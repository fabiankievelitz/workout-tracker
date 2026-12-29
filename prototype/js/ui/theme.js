import { settings } from '../core/settings.js';
import { EN } from '../core/language.js';

document.documentElement.lang = EN ? 'en' : 'de';
export function applyTheme() {
  const r = document.documentElement;
  if (settings.theme == 'auto') delete r.dataset.theme;
  else r.dataset.theme = settings.theme;
  window.Capacitor?.Plugins?.SystemBars?.setStyle({
    style: { auto: 'DEFAULT', light: 'LIGHT', dark: 'DARK' }[settings.theme],
  }).catch(() => {});
  const [red, green, blue] = getComputedStyle(document.body).backgroundColor.match(/\d+/g).map(Number);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', `rgb(${red},${green},${blue})`);
  window.Capacitor?.isNativePlatform?.() &&
    window.Capacitor.Plugins.Appearance?.background({ red, green, blue }).catch(() => {});
}
applyTheme();
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', applyTheme);
