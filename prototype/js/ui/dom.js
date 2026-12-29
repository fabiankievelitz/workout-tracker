export const $ = s => document.querySelector(s);
export const mainEl = $('#main');
/* Motion: every element with data-fk glides from its old to its new place when redrawn, new ones fade in */
export const objectIds = new WeakMap();
export let lastObjectId = 0;
export const objectId = o => {
  if (!objectIds.has(o)) objectIds.set(o, ++lastObjectId);
  return objectIds.get(o);
};
export const reducedMotion = matchMedia('(prefers-reduced-motion:reduce)');
export const EASE = { duration: 190, easing: 'cubic-bezier(.2,.7,.3,1)' };
export const animate = (el, k, o = EASE) => (reducedMotion.matches || !el ? null : el.animate(k, o));
export const positions = () => {
  const m = new Map();
  mainEl.querySelectorAll('[data-fk]').forEach(e => {
    if (e.offsetParent) m.set(e.dataset.fk, e.getBoundingClientRect().top);
  });
  return m;
};
export function glide(old) {
  if (!old.size || reducedMotion.matches) return;
  const c = v => Math.max(-innerHeight, Math.min(innerHeight, v)),
    E = [...mainEl.querySelectorAll('[data-fk]')]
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
      if (pd != null) animate(e, { opacity: [0, 1] });
    } else {
      const y = d - (pd || 0);
      if (Math.abs(y) > 0.5) animate(e, { transform: [`translateY(${y}px)`, 'none'] });
    }
  });
}
export const popSet = s => {
  const r = mainEl.querySelector(`[data-fk="s${objectId(s)}"]`);
  if (!r || !s.done) return;
  animate(
    r.querySelector('.ck'),
    { transform: ['scale(.75)', 'scale(1.12)', 'none'] },
    { duration: 240, easing: 'ease-out' },
  );
  animate(r.querySelector('.sr'), {
    backgroundColor: [
      getComputedStyle(document.body).backgroundColor,
      getComputedStyle(r.querySelector('.sr')).backgroundColor,
    ],
  });
};
export const dialogEl = $('#dlg');
