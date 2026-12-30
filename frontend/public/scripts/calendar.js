document.addEventListener('DOMContentLoaded', function () {
const YEAR = 2027, DAY = 864e5;
const season = [4, 5, 6, 7, 8]; // maí - september (0 = janúar), sama og validRange var áður
const START_MONTH = 5;          // opna á júní
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

// Mynd fyrir hverja ferð í listanum: síðasti hlutinn í link á ferðinni -> skrá í images/tours
// Ferð sem er ekki hér fær hero myndina
const PHOTOS = {
  'into-the-wild-journey-through-fjallabak': 'into-the-wild-journey-through-fjallabak.jpg',
  'forces-of-nature-across-iceland': 'forces-of-nature-across-iceland.jpg',
  'longufjorur-beach-journey': 'longufjorur-beach-journey.jpg',
  'across-the-southern-highlands': 'across-the-southern-highlands.jpg',
  'ride-under-hekla': 'ride-under-hekla.jpg',
  'trail-of-legends-2': 'trail-of-legends-2.jpg',
  'spirit-of-hekla': 'spirit-of-hekla.jpg',
  'chasing-waterfalls-from-summit-to-sea': 'chasing-waterfalls-from-summit-to-sea.jpg',
  'beach-mountain-journey': 'beach-mountain-journey.jpg',
  'snaefellsnes-magical-and-mysterious': 'snaefellsnes-magical-and-mysterious.jpg',
  'landmannalaugar-adventure': 'landmannalaugar-adventure.jpg',
  'chasing-waterfalls-foss-comfort-tour': 'chasing-waterfalls-from-summit-to-sea.jpg', // gamli linkurinn
};
const photo = t => { const f = PHOTOS[String(t.link || '').split('/').filter(Boolean).pop()]; return f ? './images/tours/' + f : './images/hero.jpg'; };

const $ = id => document.getElementById(id);
// Dagsetningar eru heilir dagar í UTC svo allir sjái sama dag, sama í hvaða tímabelti þeir eru.
// Námundað að næsta miðnætti svo þetta virki líka ef serverinn er ekki á íslenskum tíma.
const num = x => Math.round(Date.parse(x) / DAY);
const parts = n => { const d = new Date(n * DAY); return { d: d.getUTCDate(), m: d.getUTCMonth(), w: d.getUTCDay() }; };
const first = m => Date.UTC(YEAR, m, 1) / DAY;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';

let trips = [], loaded = false;
const state = { month: START_MONTH, avail: false, view: 'cal' };

/**
 * Sækja ferðir í database
 */
async function loadTrips() {
  try {
    const response = await fetch('/trips');
    if (!response.ok) throw new Error(`/trips svaraði ${response.status}`);
    trips = (await response.json())
      .map(t => ({ ...t, s: num(t.start_date), e: num(t.end_date), short: t.title.split(/ - |: /)[0] }))
      .sort((a, b) => a.s - b.s || b.e - a.e);
    loaded = true;
    draw();
  } catch (error) {
    console.error('Error fetching trips:', error);
  }
}

const open = t => parseInt(t.availability) > 0;
// Ferðir sem eru byrjaðar teljast ekki lausar í síunni
const today = Date.parse(new Date().toISOString().split('T')[0]) / DAY;
const kind = t => t.trip_type === 'excursion' ? 'Riding Excursion' : 'Riding Journey';
const range = t => {
  const a = parts(t.s), b = parts(t.e);
  return a.m === b.m ? `${a.d}–${b.d} ${MONTHS[b.m]}` : `${a.d} ${MONTHS[a.m]} – ${b.d} ${MONTHS[b.m]}`;
};
const shown = () => trips.filter(t => !state.avail || (open(t) && t.s >= today));
const startsIn = (t, m) => t.s >= first(m) && t.s < first(m + 1);

// Ferðir sem skarast fá sína eigin línu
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
    html += `<div class="week" style="grid-template-rows:var(--row) repeat(${rows},var(--row)) 10px">`;
    for (let i = 0; i < 7; i++) html += `<span class="day${w + i < a || w + i > end ? ' out' : ''}" style="grid-column:${i + 1}">${parts(w + i).d}</span>`;
    html += row.map(({ t, s, e, row }) =>
      `<a class="bar ${t.trip_type}${open(t) ? '' : ' full'}${t.s < s ? ' cutl' : ''}${t.e > e ? ' cutr' : ''}" data-id="${t.id}" ${t.link ? `href="${esc(t.link)}"` : ''}
        aria-describedby="tip" aria-label="${esc(t.title)}, ${range(t)}" style="grid-column:${s - w + 1}/${e - w + 2};grid-row:${row + 2}"><span>${esc(t.short)}</span></a>`).join('') + '</div>';
  }
  $('cal').innerHTML = html;
}

function drawList() {
  const list = shown().filter(t => startsIn(t, state.month));
  if (!loaded) { $('list').innerHTML = ''; return; }
  $('list').innerHTML = list.map(t => `<article class="${open(t) ? '' : 'full'}">
    <img loading="lazy" alt="" src="${photo(t)}">
    <div class="what"><p class="when">${range(t)}</p><h3>${esc(t.title)}</h3>
      <p><span class="dot ${t.trip_type}"></span>${kind(t)} · ${t.riding_days || 'N/A'} riding days · ${cap(t.difficulty)}</p></div>
    <div class="go"><span>${open(t) ? 'Seats available' : 'Fully booked'}</span><a class="btn ${t.trip_type}" href="${esc(t.link)}">${open(t) ? 'Book now' : 'View tour'}</a></div>
  </article>`).join('') || `<p class="none">${state.avail ? 'No tours with available seats this month. Try another month or show all tours.' : 'No tours this month.'}</p>`;
}

// Tooltip: riding days, difficulty og hvort það séu laus sæti
const tip = $('tip');
// Ekkert hover á snertiskjám: þar opnar fyrsti smellur ferðina beint
const canHover = matchMedia('(hover: hover)');
function showTip(bar) {
  if (!canHover.matches) return;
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
$('filter').onclick = e => { const b = e.target.closest('button'); if (b) { state.avail = !!b.dataset.avail; draw(); loadTrips(); } };
$('views').onclick = e => { const b = e.target.closest('button'); if (b) { state.view = b.dataset.view; draw(); } };
$('cal').onmouseover = e => { const b = e.target.closest('.bar'); b ? showTip(b) : hideTip(); };
$('cal').addEventListener('focusin', e => { const b = e.target.closest('.bar'); if (b) showTip(b); });
$('cal').addEventListener('focusout', hideTip);
// Tooltip felst við skroll, sýna það aftur þegar músin hreyfist
$('cal').onmousemove = e => { const b = tip.hidden && e.target.closest('.bar'); if (b) showTip(b); };
$('cal').onmouseleave = hideTip;
addEventListener('scroll', hideTip, { passive: true });
addEventListener('keydown', e => { if (e.key === 'Escape') hideTip(); });
// Taka tracking parametra úr slóðinni
const params = new URLSearchParams(window.location.search);
let shouldStrip = false;
for (const key of ['_gl', '_gcl_au', '_ga', '_ga_PXYSDSG8YH']) {
  if (params.has(key)) { params.delete(key); shouldStrip = true; }
}
if (shouldStrip) {
  window.history.replaceState({}, document.title, window.location.pathname + (params.toString() ? '?' + params.toString() : ''));
}

draw();
loadTrips();
});
