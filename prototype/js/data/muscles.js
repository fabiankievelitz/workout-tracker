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
