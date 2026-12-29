/* S.set, already read here because numbers and names depend on it. Missing values come from SET0 */
export const SET0 = {
  bel: 'v',
  lang: 'de',
  einheit: 'kg',
  theme: 'auto',
  pause: 180,
  wach: true,
  glocke: true,
  impuls: true,
};
export let ein = { ...SET0 };
try {
  Object.assign(ein, JSON.parse(localStorage.getItem('wt-proto-1'))?.set);
} catch {}
export const KEY = 'wt-proto-1';
