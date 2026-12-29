/* In the Android app the system takes over the rest alarm, in the browser the page itself beeps */
export const NATIVE_TIMER = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins.RestTimer : null;
/* iPhone and iPad: the iPad reports itself as a Mac. IOS_BROWSER = opened in the browser, not from the Home Screen */
export const IOS =
  !NATIVE_TIMER &&
  (/iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1));
export const IOS_BROWSER = IOS && !navigator.standalone && !matchMedia('(display-mode:standalone)').matches;
