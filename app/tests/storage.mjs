// Stands in for the browser's storage. Import this first, the core reads its data while loading
export const KEY = 'wt-proto-1';
const data = {};
globalThis.localStorage = {
  getItem: k => data[k] ?? null,
  setItem: (k, v) => { data[k] = String(v); },
  removeItem: k => { delete data[k]; },
};
export const fill = state => localStorage.setItem(KEY, JSON.stringify(state));
export const set = (kg, r, more) => ({ k: 'a', kg, r, ...more });
export const core = name => import(`../../prototype/js/core/${name}.js`);
