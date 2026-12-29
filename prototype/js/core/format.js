import { EN, LOC } from './language.js';

export const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
export const num = v => (Math.round(v * 100) / 100).toLocaleString(LOC).replace('-', '−');
export const iso = d =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const day = s => {
  const [a, b, c] = s.split('-');
  return new Date(a, b - 1, c);
};
export const ago = n => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return iso(d);
};
export const DF = {};
export const fd = (s, o = { weekday: 'short', day: 'numeric', month: 'short' }) =>
  (DF[LOC + JSON.stringify(o)] ??= new Intl.DateTimeFormat(LOC, o)).format(day(s));
export const mmss = t => {
  t = Math.max(0, Math.round(t));
  return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
};
export const rnd = (v, s) => Math.round(v / s) * s;
export const clone = o => JSON.parse(JSON.stringify(o));
export const nachTag = (a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
export const duo = (a, b, f = num) => (b == null || a === b ? f(a) : f(a) + '/' + f(b));
export const nW = n => (n == 1 ? '1 Workout' : n + ' Workouts');
export const nS = n => (n == 1 ? '1 Satz' : num(n) + ' Sätze');
export const prTxt = n => (n == 1 ? '1 Rekord' : n + ' Rekorde');
export const plain = v => num(v).replace(EN ? /,/g : /\./g, '');
export const neuId = k => k + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
