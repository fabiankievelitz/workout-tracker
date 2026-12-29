export const $ = s => document.querySelector(s);
export const M = $('#main');
/* Motion: every element with data-fk glides from its old to its new place when redrawn, new ones fade in */
export const ids = new WeakMap();
export let nid = 0;
export const kid = o => {
  if (!ids.has(o)) ids.set(o, ++nid);
  return ids.get(o);
};
export const calm = matchMedia('(prefers-reduced-motion:reduce)');
export const EASE = { duration: 190, easing: 'cubic-bezier(.2,.7,.3,1)' };
export const anim = (el, k, o = EASE) => (calm.matches || !el ? null : el.animate(k, o));
export const spots = () => {
  const m = new Map();
  M.querySelectorAll('[data-fk]').forEach(e => {
    if (e.offsetParent) m.set(e.dataset.fk, e.getBoundingClientRect().top);
  });
  return m;
};
export function glide(old) {
  if (!old.size || calm.matches) return;
  const c = v => Math.max(-innerHeight, Math.min(innerHeight, v)),
    E = [...M.querySelectorAll('[data-fk]')]
      .filter(e => e.offsetParent)
      .map(e => ({
        e,
        k: e.dataset.fk,
        t: e.getBoundingClientRect().top,
        p: e.parentElement.closest('[data-fk]')?.dataset.fk,
      })),
    D = new Map(E.map(x => [x.k, old.has(x.k) ? c(old.get(x.k) - x.t) : null]));
  E.forEach(({ e, k, p }) => {
    const d = D.get(k),
      pd = p ? D.get(p) : 0;
    if (d == null) {
      if (pd != null) anim(e, { opacity: [0, 1] });
    } else {
      const y = d - (pd || 0);
      if (Math.abs(y) > 0.5) anim(e, { transform: [`translateY(${y}px)`, 'none'] });
    }
  });
}
export const pop = s => {
  const r = M.querySelector(`[data-fk="s${kid(s)}"]`);
  if (!r || !s.done) return;
  anim(
    r.querySelector('.ck'),
    { transform: ['scale(.75)', 'scale(1.12)', 'none'] },
    { duration: 240, easing: 'ease-out' },
  );
  anim(r.querySelector('.sr'), {
    backgroundColor: [
      getComputedStyle(document.body).backgroundColor,
      getComputedStyle(r.querySelector('.sr')).backgroundColor,
    ],
  });
};
export const D = $('#dlg');
