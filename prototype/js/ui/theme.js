import { ein } from '../core/settings.js';
import { EN } from '../core/language.js';

document.documentElement.lang = EN ? 'en' : 'de';
export function thema() {
  const r = document.documentElement;
  if (ein.theme == 'auto') delete r.dataset.theme;
  else r.dataset.theme = ein.theme;
  window.Capacitor?.Plugins?.SystemBars?.setStyle({
    style: { auto: 'DEFAULT', light: 'LIGHT', dark: 'DARK' }[ein.theme],
  }).catch(() => {});
  const [red, green, blue] = getComputedStyle(document.body).backgroundColor.match(/\d+/g).map(Number);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', `rgb(${red},${green},${blue})`);
  window.Capacitor?.isNativePlatform?.() &&
    window.Capacitor.Plugins.Appearance?.background({ red, green, blue }).catch(() => {});
}
thema();
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', thema);
