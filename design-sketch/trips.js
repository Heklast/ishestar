// Copy of the 2027 trips from https://tourschedule.ishestar.is/trips (29 Dec 2026), sketch only.
// The real page would fetch("/trips") as it does today.
const P = 'https://www.ishestar.is/en/portfolio/';
const TRIPS = [
  [188,'Chasing Waterfalls - From Summit to Sea','2027-06-08','2027-06-14','chasing-waterfalls-from-summit-to-sea',5,'intermediate',1,'journey'],
  [179,'Spirit of Hekla','2027-06-15','2027-06-18','spirit-of-hekla',4,'intermediate',1,'excursion'],
  [189,'Chasing Waterfalls - From Summit to Sea','2027-06-18','2027-06-24','chasing-waterfalls-from-summit-to-sea',5,'intermediate',1,'journey'],
  [186,'Beach and mountain ride','2027-06-19','2027-06-22','beach-mountain-journey',3,'advanced',1,'journey'],
  [170,'Ride Under Hekla','2027-06-22','2027-06-24','ride-under-hekla',3,'intermediate',1,'excursion'],
  [185,'Löngufjörur beach ride','2027-06-22','2027-06-26','longufjorur-beach-journey',2,'intermediate',1,'journey'],
  [55,'Spirit of Hekla','2027-06-26','2027-06-29','spirit-of-hekla',4,'intermediate',1,'excursion'],
  [175,'Snaefellsnes - Magical and mysterious','2027-06-30','2027-07-05','snaefellsnes-magical-and-mysterious',5,'intermediate',1,'journey'],
  [167,'Across the Southern Highlands','2027-07-02','2027-07-07','across-the-southern-highlands',5,'intermediate',1,'journey'],
  [190,'Chasing Waterfalls - From Summit to Sea','2027-07-04','2027-07-10','chasing-waterfalls-from-summit-to-sea',5,'intermediate',1,'journey'],
  [176,'Snaefellsnes - Magical and mysterious','2027-07-05','2027-07-10','snaefellsnes-magical-and-mysterious',5,'intermediate',1,'journey'],
  [171,'Ride Under Hekla','2027-07-08','2027-07-10','ride-under-hekla',3,'intermediate',1,'excursion'],
  [177,'Snaefellsnes - Magical and mysterious','2027-07-14','2027-07-19','snaefellsnes-magical-and-mysterious',5,'intermediate',1,'journey'],
  [191,'Chasing Waterfalls - From Summit to Sea','2027-07-15','2027-07-21','chasing-waterfalls-from-summit-to-sea',5,'intermediate',1,'journey'],
  [178,'Snaefellsnes - Magical and mysterious','2027-07-19','2027-07-24','snaefellsnes-magical-and-mysterious',5,'intermediate',1,'journey'],
  [46,'Landmannalaugar Expedition','2027-07-24','2027-07-30','landmannalaugar-adventure',6,'advanced',1,'journey'],
  [181,'Trail of Legends','2027-07-28','2027-08-02','trail-of-legends-2',6,'intermediate',1,'journey'],
  [172,'Ride Under Hekla','2027-08-03','2027-08-05','ride-under-hekla',3,'intermediate',1,'excursion'],
  [168,'Across the Southern Highlands','2027-08-06','2027-08-11','across-the-southern-highlands',5,'intermediate',1,'journey'],
  [193,'Forces of Nature: Across Iceland','2027-08-07','2027-08-15','forces-of-nature-across-iceland',9,'advanced',1,'journey'],
  [192,'Chasing Waterfalls - From Summit to Sea','2027-08-08','2027-08-14','chasing-waterfalls-from-summit-to-sea',5,'intermediate',1,'journey'],
  [184,'Landmannalaugar Expedition','2027-08-16','2027-08-22','landmannalaugar-adventure',6,'advanced',1,'journey'],
  [194,'Into the Wild - Journey through Fjallabak','2027-08-24','2027-08-30','into-the-wild-journey-through-fjallabak',6,'advanced',1,'journey'],
  [183,'Spirit of Hekla','2027-08-25','2027-08-28','spirit-of-hekla',4,'intermediate',1,'excursion'],
  [173,'Ride Under Hekla','2027-09-09','2027-09-11','ride-under-hekla',3,'intermediate',1,'excursion'],
  [174,'Ride Under Hekla','2027-09-16','2027-09-18','ride-under-hekla',3,'intermediate',1,'excursion'],
].map(([id,title,start,end,slug,riding_days,difficulty,availability,trip_type]) =>
  ({id,title,start,end,slug,link:P+slug+'/',riding_days,difficulty,availability,trip_type}));

// Same photo as each tour's card on ishestar.is
const T = 'https://www.ishestar.is/wp-content/uploads/elementor/thumbs/';
const PHOTOS = {
  'into-the-wild-journey-through-fjallabak': T+'IMG_5474-rxroa9e48niiyoc9yoyh79v2wtxeqogi4qpjhbm05c.jpg',
  'forces-of-nature-across-iceland': T+'ICE_9250_6873-copy-1-scaled-rv4z1k0i15ozjyfxrb0zsy05wdt4554ky94hgem6o0.jpg',
  'longufjorur-beach-journey': T+'fjorur_1184-1-scaled-1-rustgatobyob46xapdi31q1vbllk24snevng1i4hts.jpg',
  'across-the-southern-highlands': T+'ICE_7682_9051-copy-2-rupaoeaetx19g68zp3owzwpwpmhzcfewxni7gb2jb4.jpg',
  'ride-under-hekla': T+'IMG_3108-copy-scaled-rur7xgm3jvuovaxmy8rhsajd3ki1zzphd6d9joku2o.jpg',
  'trail-of-legends-2': T+'IMG_9068-copy-1-rusksjopm3wog3rj4m8m2e66iy6z435kju9xxod5j4.jpg',
  'spirit-of-hekla': T+'ICE_2105_8252-copy-runbwzwl1pu4wihmpz3pkqi84ub2qqexd71po44i80.jpg',
  'chasing-waterfalls-from-summit-to-sea': T+'summit-to-sea-img-1-rrunhe4o7z3emhe8yy4n6b5vaxo6xufef423v1jakg.jpeg',
  'beach-mountain-journey': T+'fjorur_0969-1536x1024-1-rusth7q0z5xcejlid9q0yzr0433ejjf97ehfu6rps0.jpg',
  'snaefellsnes-magical-and-mysterious': T+'fjorur_0700-scaled-e1670242377950-rrunhkpjjtcevr4owiz15ri3gmrrfq5is0mi7z9jcw.jpg',
  'landmannalaugar-adventure': T+'00A0151_4490-copy-scaled-e1709742481638-rrunhgy6sh79lba5ihcivsg933aakxqlfi0kavf41s.jpg',
};
