/* state.set, already read here because numbers and names depend on it. Missing values come from DEFAULT_SETTINGS */
export const DEFAULT_SETTINGS = {
  bel: 'v',
  lang: 'de',
  einheit: 'kg',
  theme: 'auto',
  pause: 180,
  wach: true,
  glocke: true,
  impuls: true,
  erinnern: true,
};
export let settings = { ...DEFAULT_SETTINGS };
try {
  Object.assign(settings, JSON.parse(localStorage.getItem('wt-proto-1'))?.set);
} catch {}
export const STORAGE_KEY = 'wt-proto-1';
