import { EN, LOCALE } from './language.js';

export const escapeHtml = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
export const formatNumber = v => (Math.round(v * 100) / 100).toLocaleString(LOCALE).replace('-', '−');
export const isoDate = d =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const parseDate = s => {
  const [a, b, c] = s.split('-');
  return new Date(a, b - 1, c);
};
export const daysAgo = n => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return isoDate(d);
};
export const dateFormats = {};
export const formatDate = (s, o = { weekday: 'short', day: 'numeric', month: 'short' }) =>
  (dateFormats[LOCALE + JSON.stringify(o)] ??= new Intl.DateTimeFormat(LOCALE, o)).format(parseDate(s));
export const formatTime = t => {
  t = Math.max(0, Math.round(t));
  const two = x => String(x).padStart(2, '0'),
    h = Math.floor(t / 3600);
  return (h ? h + ':' + two(Math.floor((t % 3600) / 60)) : Math.floor(t / 60)) + ':' + two(t % 60);
};
export const roundTo = (v, s) => Math.round(v / s) * s;
export const clone = o => JSON.parse(JSON.stringify(o));
export const byDate = (a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
export const formatPair = (a, b, f = formatNumber) => (b == null || a === b ? f(a) : f(a) + '/' + f(b));
export const workoutCount = n => (n == 1 ? '1 Workout' : n + ' Workouts');
export const setCount = n => (n == 1 ? '1 Satz' : formatNumber(n) + ' Sätze');
export const recordCount = n => (n == 1 ? '1 Rekord' : n + ' Rekorde');
export const inputNumber = v => formatNumber(v).replace(EN ? /,/g : /\./g, '');
export const newId = k => k + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
