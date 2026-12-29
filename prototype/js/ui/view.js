export const view = {
  tab: 'train',
  stack: [],
  picked: new Map() /* exercise: number of sets, 0 = as last time */,
  query: '',
  group: '',
  metric: {},
  month: new Date(),
  selected: null,
  stopwatch: null,
  pad: null,
  lastSet: null,
  undo: null,
  beeped: false,
  /* Everything from the file is checked and rebuilt, because IDs and numbers later appear unescaped in the page */
  backup: null,
  imported: null,
  historyView: 'wo',
  historyMetric: 'v',
  historyCount: 10,
  showAllMeasures: {},
  filters: {},
  /* Setup on the first start in three steps, all optional and changeable later. setup = open, closing it counts as done */
  setup: false,
  /* Redrawing replaces all buttons. So that screen reader and keyboard stay in place, the button used last (same data-a) gets the focus back.
 focusKey applies to the page, every open dialog remembers its own. focusVisible = frame only when using the keyboard */
  focusKey: undefined,
  focusVisible: false,
};
view.month.setDate(1);
export const clearSearch = () => {
  view.query = view.group = '';
  view.filters = {};
};
