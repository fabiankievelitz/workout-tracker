/* state.set, already read here because numbers and names depend on it. Missing values come from DEFAULT_SETTINGS */
export const DEFAULT_SETTINGS = {
  bel: 'v',
  lang: 'auto',
  langUe: 'app',
  langMu: 'app',
  einheit: 'kg',
  theme: 'auto',
  pause: 180,
  wach: true,
  glocke: true,
  impuls: true,
  erinnern: true,
  ziel: 'muskel',
  split: 'ganz',
  fokus: [],
};
export let settings = { ...DEFAULT_SETTINGS };
try {
  const stored = JSON.parse(localStorage.getItem('wt-proto-1'));
  /* Data without a language is from the time when the app was always German */
  Object.assign(settings, stored && { lang: 'de' }, stored?.set);
} catch {}
export const STORAGE_KEY = 'wt-proto-1';
