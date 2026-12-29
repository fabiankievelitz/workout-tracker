export const view = {
  tab: 'train',
  stack: [],
  pick: new Set(),
  q: '',
  grp: '',
  met: {},
  month: new Date(),
  sel: null,
  sw: null,
  pad: null,
  lastSet: null,
  undo: null,
  beeped: false,
  /* Everything from the file is checked and rebuilt, because IDs and numbers later appear unescaped in the page */
  sich: null,
  imp: null,
  hs: 'wo',
  hm: 'v',
  hn: 10,
  messAlle: {},
  FI: {},
  /* Setup on the first start in three steps, all optional and changeable later. einr = open, closing it counts as done */
  einr: false,
  /* Redrawing replaces all buttons. So that screen reader and keyboard stay in place, the button used last (same data-a) gets the focus back.
 fok applies to the page, every open dialog remembers its own. fv = frame only when using the keyboard */
  fok: undefined,
  fv: false,
};
view.month.setDate(1);
export const leer = () => {
  view.q = view.grp = '';
  view.FI = {};
};
