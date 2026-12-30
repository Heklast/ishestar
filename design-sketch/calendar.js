{
const YEAR = 2027, DAY = 864e5;
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const $ = id => document.getElementById(id);
// Dates are handled as plain YYYY-MM-DD in UTC, so visitors in every time zone see the same day.
const num = iso => Date.parse(iso + 'T00:00:00Z') / DAY;
const parts = n => { const d = new Date(n * DAY); return { d: d.getUTCDate(), m: d.getUTCMonth(), w: d.getUTCDay() }; };
const first = m => Date.UTC(YEAR, m, 1) / DAY;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';
const today = new Date(); const now = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / DAY;

const trips = TRIPS.map(t => ({ ...t, s: num(t.start), e: num(t.end), short: t.title.split(/ - |: /)[0] })).sort((a, b) => a.s - b.s || b.e - a.e);
// Add ?demo=soldout to the address to preview fully booked tours.
if (new URLSearchParams(location.search).get('demo') === 'soldout') trips.forEach((t, i) => { if (i % 4 === 1) t.availability = 0; });
const open = t => Number(t.availability) > 0 && t.s >= now;
const kind = t => t.trip_type === 'excursion' ? 'Riding Excursions' : 'Riding Journeys';

const season = [...new Set(trips.flatMap(t => [parts(t.s).m, parts(t.e).m]))].sort((a, b) => a - b);
const state = { month: season[0], avail: false, view: 'cal' };

const range = (t, mon = m => MONTHS[m]) => {
  const a = parts(t.s), b = parts(t.e);
  return a.m === b.m ? `${a.d}–${b.d} ${mon(b.m)}` : `${a.d} ${mon(a.m)} – ${b.d} ${mon(b.m)}`;
};
const shown = () => trips.filter(t => !state.avail || open(t));
const startsIn = (t, m) => parts(t.s).m === m;

// Give overlapping tours their own row
function lanes(list, a, b) {
  const ends = [];
  return list.filter(t => t.s <= b && t.e >= a).map(t => {
    const s = Math.max(t.s, a), e = Math.min(t.e, b);
    let row = ends.findIndex(x => x < s); if (row < 0) row = ends.length;
    ends[row] = e;
    return { t, s, e, row };
  });
}

function drawCal() {
  const a = first(state.month), end = first(state.month + 1) - 1, list = shown();
  let html = `<div class="week names">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => `<span>${d}</span>`).join('')}</div>`;
  for (let w = a - parts(a).w; w <= end; w += 7) {
    const row = lanes(list, w, w + 6), rows = Math.max(2, ...row.map(x => x.row + 1));
    html += `<div class="week" style="grid-template-rows:34px repeat(${rows},34px) 10px">`;
    for (let i = 0; i < 7; i++) html += `<span class="day${w + i < a || w + i > end ? ' out' : ''}" style="grid-column:${i + 1}">${parts(w + i).d}</span>`;
    html += row.map(({ t, s, e, row }) =>
      `<a class="bar ${t.trip_type}${open(t) ? '' : ' full'}${t.s < s ? ' cutl' : ''}${t.e > e ? ' cutr' : ''}" data-id="${t.id}" href="${esc(t.link)}"
        aria-describedby="tip" aria-label="${esc(t.title)}, ${range(t)}" style="grid-column:${s - w + 1}/${e - w + 2};grid-row:${row + 2}">${esc(t.short)}</a>`).join('') + '</div>';
  }
  $('cal').innerHTML = html;
}

function drawList() {
  const list = shown().filter(t => startsIn(t, state.month));
  $('list').innerHTML = list.map(t => `<article class="${open(t) ? '' : 'full'}">
    <img loading="lazy" alt="" src="${PHOTOS[t.slug] || ''}">
    <div class="what"><p class="when">${range(t)}</p><h3>${esc(t.title)}</h3>
      <p><span class="dot ${t.trip_type}"></span>${kind(t).slice(0, -1)} · ${t.riding_days} riding days · ${cap(t.difficulty)}</p></div>
    <div class="go"><span>${open(t) ? 'Seats available' : 'Fully booked'}</span><a class="btn ${t.trip_type}" href="${esc(t.link)}">${open(t) ? 'Book now' : 'View tour'}</a></div>
  </article>`).join('') || '<p class="none">No tours with available seats this month. Try another month or show all tours.</p>';
}

// Hover info: the same three facts as on the live page, under the tour's full name
const tip = $('tip');
function showTip(bar) {
  const t = trips.find(t => t.id === +bar.dataset.id);
  document.querySelectorAll('#cal .bar').forEach(b => b.classList.toggle('hover', b.dataset.id === bar.dataset.id));
  tip.className = `tip ${t.trip_type}`;
  tip.innerHTML = `<h3>${esc(t.title)}</h3>
    <dl><div><dt>Riding days</dt><dd>${t.riding_days || 'N/A'}</dd></div><div><dt>Difficulty</dt><dd>${cap(t.difficulty) || 'Unknown'}</dd></div></dl>
    <p class="${open(t) ? '' : 'full'}">${open(t) ? 'A few seats still available!' : 'Fully booked'}</p>`;
  tip.hidden = false;
  const b = bar.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight, top = document.querySelector('.top').offsetHeight;
  const mid = b.left + b.width / 2, left = Math.max(12, Math.min(mid - w / 2, document.documentElement.clientWidth - w - 12));
  const below = b.top - h - 12 < top;
  tip.classList.toggle('below', below);
  tip.style.left = left + 'px';
  tip.style.top = (below ? b.bottom + 12 : b.top - h - 12) + 'px';
  tip.style.setProperty('--arrow', mid - left + 'px');
}
function hideTip() { tip.hidden = true; document.querySelectorAll('#cal .hover').forEach(b => b.classList.remove('hover')); }

function draw() {
  hideTip();
  $('monthTitle').textContent = `${MONTHS[state.month]} ${YEAR}`;
  $('prev').disabled = state.month === season[0];
  $('next').disabled = state.month === season.at(-1);
  $('board').dataset.view = state.view;
  document.querySelectorAll('#filter button').forEach(b => b.setAttribute('aria-pressed', !!b.dataset.avail === state.avail));
  document.querySelectorAll('#views button').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === state.view));
  drawCal(); drawList();
}
const step = n => { state.month = season[season.indexOf(state.month) + n] ?? state.month; draw(); };

$('prev').onclick = () => step(-1);
$('next').onclick = () => step(1);
$('filter').onclick = e => { const b = e.target.closest('button'); if (b) { state.avail = !!b.dataset.avail; draw(); } };
$('views').onclick = e => { const b = e.target.closest('button'); if (b) { state.view = b.dataset.view; draw(); } };
$('cal').onmouseover = e => { const b = e.target.closest('.bar'); b ? showTip(b) : hideTip(); };
$('cal').addEventListener('focusin', e => { const b = e.target.closest('.bar'); if (b) showTip(b); });
$('cal').addEventListener('focusout', hideTip);
// Scrolling hides the box, so bring it back when the mouse moves again
$('cal').onmousemove = e => { const b = tip.hidden && e.target.closest('.bar'); if (b) showTip(b); };
$('cal').onmouseleave = hideTip;
addEventListener('scroll', hideTip, { passive: true });
addEventListener('keydown', e => { if (e.key === 'Escape') hideTip(); });
$('menu').onclick = () => $('menu').setAttribute('aria-expanded', $('nav').classList.toggle('open'));
draw();
}
