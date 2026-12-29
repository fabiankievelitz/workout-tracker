import { ein } from './settings.js';
import { num, rnd } from './format.js';

/* Weights are always kept in kg in the state. aus = for display in the chosen unit, rein = input back to kg, mehr = one step st (in kg) further.
 Pound steps are double the number in lb: 2.5 kg becomes 5 lb. Quarter pounds stay even, also across old roundings to 0.01 kg */
export const LB = ein.einheit == 'lb';
export const KG = LB ? 'lb' : 'kg';
export const PFD = 0.45359237;
export const rein = v => (LB ? Math.round(v * PFD * 1e5) / 1e5 : v);
export const aus = k => {
  if (!LB || k == null) return k;
  const x = k / PFD,
    q = Math.round(x * 4) / 4;
  return Math.abs(x - q) < 0.0125 ? q : Math.round(x * 10) / 10;
};
export const umSt = (k, st) => (LB ? rein(aus(k) + st * 2) : k + st);
export const rndK = (v, st) => (LB ? rein(rnd(aus(v), st * 2)) : rnd(v, st));
export const kz = v => num(aus(v));
export const mz = (v, u) => (u == 'kg' ? aus(v) : v);
export const mu = u => (u == 'kg' ? KG : u);
export const sgn = k => (k > 0 ? '+' : '') + kz(k) + ' ' + KG;
export const signed = v => (v > 0 ? '+' : '') + num(v);
export const kzs = v => signed(aus(v));
