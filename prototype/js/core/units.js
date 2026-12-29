import { settings } from './settings.js';
import { formatNumber, roundTo } from './format.js';

/* Weights are always kept in kg in the state. fromKg = for display in the chosen unit, toKg = input back to kg, addStep = one step st (in kg) further.
 Pound steps are double the number in lb: 2.5 kg becomes 5 lb. Quarter pounds stay even, also across old roundings to 0.01 kg */
export const LB = settings.einheit == 'lb';
export const KG = LB ? 'lb' : 'kg';
export const KG_PER_LB = 0.45359237;
export const toKg = v => (LB ? Math.round(v * KG_PER_LB * 1e5) / 1e5 : v);
export const fromKg = k => {
  if (!LB || k == null) return k;
  const x = k / KG_PER_LB,
    q = Math.round(x * 4) / 4;
  return Math.abs(x - q) < 0.0125 ? q : Math.round(x * 10) / 10;
};
export const addStep = (k, st) => (LB ? toKg(fromKg(k) + st * 2) : k + st);
export const roundKg = (v, st) => (LB ? toKg(roundTo(fromKg(v), st * 2)) : roundTo(v, st));
export const formatKg = v => formatNumber(fromKg(v));
export const toShown = (v, u) => (u == 'kg' ? fromKg(v) : v);
export const shownUnit = u => (u == 'kg' ? KG : u);
export const signedKgUnit = k => (k > 0 ? '+' : '') + formatKg(k) + ' ' + KG;
export const formatSigned = v => (v > 0 ? '+' : '') + formatNumber(v);
export const signedKg = v => formatSigned(fromKg(v));
