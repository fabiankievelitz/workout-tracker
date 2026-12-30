export const TYPES = {
  wr: 'Gewicht × Wiederholungen',
  bw: 'Körpergewicht ± Last × Wdh.',
  iso: 'Halten: Zeit ± Last',
  jump: 'Sprung: Höhe oder Weite × Wdh.',
  cardio: 'Cardio: Zeit und Strecke',
};
/* Kinds of exercises for the filter */
export const KINDS = { kraft: 'Kraft', dehn: 'Dehnen', cardio: 'Cardio', sprung: 'Sprünge' };
export const SET_KINDS = { w: 'Aufwärmen', d: 'Drop', p: 'Rest-Pause' };
/* Body measurements with history: key in the state, field on the entry. The lists are sorted by date, one entry per day */
export const MEASUREMENTS = {
  bw: { n: 'Körpergewicht', f: 'kg', min: 20, max: 400 },
  gr: { n: 'Größe', f: 'cm', min: 80, max: 250 },
};
