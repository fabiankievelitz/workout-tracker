/* ---------- Muscle strands ---------- abbreviation: name */
export const MUSCLE_NAMES = {
  bo: 'Obere Brust',
  bm: 'Mittlere Brust',
  bu: 'Untere Brust',
  dv: 'Vordere Schulter',
  ds: 'Seitliche Schulter',
  dh: 'Hintere Schulter',
  rota: 'Rotatorenmanschette',
  to: 'Oberer Trapez',
  tm: 'Mittlerer Trapez, Rhomboiden',
  tu: 'Unterer Trapez',
  lat: 'Latissimus',
  uruecken: 'Rückenstrecker',
  bl: 'Bizeps, langer Kopf (außen)',
  bk: 'Bizeps, kurzer Kopf (innen)',
  bra: 'Brachialis',
  tl: 'Trizeps, langer Kopf',
  ts: 'Trizeps, seitlicher Kopf',
  td: 'Trizeps, mittlerer Kopf',
  brr: 'Oberarmspeichenmuskel',
  fb: 'Unterarmbeuger, Griff',
  fs: 'Unterarmstrecker',
  ao: 'Obere Bauchmuskeln',
  au: 'Untere Bauchmuskeln',
  obl: 'Seitliche Bauchmuskeln',
  hueftb: 'Hüftbeuger',
  rf: 'Quadrizeps, gerader Kopf',
  vl: 'Quadrizeps, äußerer Kopf',
  vm: 'Quadrizeps, innerer Kopf',
  adduktoren: 'Adduktoren',
  gm: 'Großer Gesäßmuskel',
  gd: 'Mittlerer Gesäßmuskel',
  bf: 'Beinbeuger außen (Bizeps femoris)',
  se: 'Beinbeuger innen',
  ga: 'Zwillingswadenmuskel',
  so: 'Schollenmuskel',
  ti: 'Schienbeinmuskel',
  sa: 'Vorderer Sägemuskel',
  tmj: 'Großer Rundmuskel',
  sar: 'Schneidermuskel',
};
export const GROUPS = ['Brust', 'Rücken', 'Beine', 'Schultern', 'Arme', 'Rumpf', 'Mobilität', 'Athletik', 'Cardio'];
/* Sets per muscle in the running workout: p main muscle, q assisting, t stabilizing. SHARES: how much one set counts for each */
export const SHARES = { p: 1, q: 0.5, t: 0.2 };
/* Muscle volume of one side in cm³, for the size of an exercise (core/week.js). Measured with MRI: legs from Handsfield et al. 2014 as quoted in
 https://pmc.ncbi.nlm.nih.gov/articles/PMC7707470 (table 2), arms, shoulders, chest and latissimus from Holzbaur et al. 2007 (table 2).
 Our own estimates: trapezius, back extensors, abdominals, serratus, psoas, forearms and how chest, deltoid, biceps and triceps split into parts */
export const MUSCLE_VOLUME = {
  bo: 80,
  bm: 130,
  bu: 80,
  dv: 110,
  ds: 150,
  dh: 120,
  rota: 361,
  to: 70,
  tm: 110,
  tu: 50,
  lat: 262,
  tmj: 33,
  uruecken: 350,
  bl: 72,
  bk: 72,
  bra: 144,
  tl: 150,
  ts: 130,
  td: 92,
  brr: 65,
  fb: 230,
  fs: 130,
  ao: 90,
  au: 60,
  obl: 250,
  sa: 150,
  hueftb: 300,
  sar: 123,
  rf: 217,
  vl: 699,
  vm: 585,
  bf: 274,
  se: 365,
  adduktoren: 704,
  gm: 747,
  gd: 286,
  ga: 378,
  so: 410,
  ti: 121,
};
/* Refining the groups: group > muscle > part. [ID, name, parts], without parts the ID is the muscle itself (MUSCLE_NAMES) */
export const MUSCLE_TREE = {
  Brust: [
    ['bo', 'Obere Brust'],
    ['bm', 'Mittlere Brust'],
    ['bu', 'Untere Brust'],
  ],
  Rücken: [
    [
      '_lat',
      'Latissimus',
      [
        ['lat', 'Breiter Rückenmuskel'],
        ['tmj', 'Großer Rundmuskel'],
      ],
    ],
    [
      '_trap',
      'Trapez',
      [
        ['to', 'Oberer'],
        ['tm', 'Mittlerer, Rhomboiden'],
        ['tu', 'Unterer'],
      ],
    ],
    ['uruecken', 'Rückenstrecker'],
  ],
  Beine: [
    [
      '_quad',
      'Quadrizeps',
      [
        ['rf', 'Gerader Kopf'],
        ['vl', 'Äußerer Kopf'],
        ['vm', 'Innerer Kopf'],
      ],
    ],
    [
      '_ham',
      'Beinbeuger',
      [
        ['bf', 'Außen'],
        ['se', 'Innen'],
      ],
    ],
    [
      '_po',
      'Gesäß',
      [
        ['gm', 'Großer Gesäßmuskel'],
        ['gd', 'Mittlerer Gesäßmuskel'],
      ],
    ],
    [
      '_wade',
      'Waden',
      [
        ['ga', 'Zwillingswadenmuskel'],
        ['so', 'Schollenmuskel'],
      ],
    ],
    ['adduktoren', 'Adduktoren'],
    [
      '_hf',
      'Hüftbeuger',
      [
        ['hueftb', 'Iliopsoas'],
        ['sar', 'Schneidermuskel'],
      ],
    ],
    ['ti', 'Schienbeinmuskel'],
  ],
  Schultern: [
    ['dv', 'Vordere Schulter'],
    ['ds', 'Seitliche Schulter'],
    ['dh', 'Hintere Schulter'],
    ['rota', 'Rotatorenmanschette'],
  ],
  Arme: [
    [
      '_biz',
      'Bizeps',
      [
        ['bl', 'Langer Kopf (außen)'],
        ['bk', 'Kurzer Kopf (innen)'],
      ],
    ],
    [
      '_tri',
      'Trizeps',
      [
        ['tl', 'Langer Kopf'],
        ['ts', 'Seitlicher Kopf'],
        ['td', 'Mittlerer Kopf'],
      ],
    ],
    ['bra', 'Brachialis'],
    [
      '_ua',
      'Unterarme',
      [
        ['brr', 'Oberarmspeichenmuskel'],
        ['fb', 'Unterarmbeuger, Griff'],
        ['fs', 'Unterarmstrecker'],
      ],
    ],
  ],
  Rumpf: [
    ['ao', 'Obere Bauchmuskeln'],
    ['au', 'Untere Bauchmuskeln'],
    ['obl', 'Seitliche Bauchmuskeln'],
    ['sa', 'Vorderer Sägemuskel'],
  ],
};
