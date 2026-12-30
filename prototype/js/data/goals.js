/* Goals in the settings, they steer the recommendations. sets = weekly sets after which a muscle counts as done, small = how strongly small exercises are preferred at the start and at the end of a workout, below 0 large ones,
   often = how much the exercise you do most counts extra. The first goal is how recommendations worked before there were goals */
export const GOALS = {
  muskel: { n: 'Muskelaufbau', sets: 12, small: [0, 1.5], often: 2 },
  kraft: { n: 'Kraft', sets: 12, small: [-1, -0.5], often: 4 },
  fit: { n: 'Fit bleiben', sets: 6, small: [0, 1.5], often: 2 },
};
/* Which parts belong to one workout. With several days the app works out whose turn it is */
export const SPLITS = {
  ganz: { n: 'Ganzkörper' },
  ober: { n: 'Nur Oberkörper', days: [['push', 'pull']] },
  unter: { n: 'Nur Unterkörper', days: [['legs']] },
  ou: { n: 'Ober- und Unterkörper im Wechsel', days: [['push', 'pull'], ['legs']] },
  ppl: { n: 'Push, Pull, Beine', days: [['push'], ['pull'], ['legs']] },
};
/* Part of the body per muscle. The abdominal muscles are missing, they fit any workout */
export const BODY_PARTS = Object.fromEntries(
  Object.entries({
    push: 'bo bm bu dv ds tl ts td sa',
    pull: 'lat tmj to tm tu dh rota bl bk bra brr fb fs',
    legs: 'uruecken rf vl vm bf se gm gd ga so adduktoren hueftb sar ti',
  }).flatMap(([k, m]) => m.split(' ').map(x => [x, k])),
);
/* Groups to focus on. Such a muscle counts FOCUS.weight times and is done only after FOCUS.sets times the weekly sets */
export const FOCUS_GROUPS = {
  brust: ['Brust', 'bo bm bu'],
  ruecken: ['Rücken', 'lat tmj to tm tu uruecken'],
  schulter: ['Schultern', 'dv ds dh'],
  arme: ['Arme', 'bl bk bra tl ts td brr fb fs'],
  beine: ['Beine', 'rf vl vm bf se adduktoren ga so'],
  po: ['Gesäß', 'gm gd'],
  rumpf: ['Rumpf', 'ao au obl'],
};
export const FOCUS = { weight: 2, sets: 1.5 };
