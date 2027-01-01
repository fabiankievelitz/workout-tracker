// Tests the APK in a running emulator with real taps: update over an older version, workout, rest timer, history, large type.
// Call: node scripts/android-test.mjs [older APK]   Without an older APK the current one is installed over itself.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { versions } from './version.mjs';

const app = join(dirname(fileURLToPath(import.meta.url)), '..');
const APK = join(app, 'android/app/build/outputs/apk/debug/app-debug.apk');
const ID = 'de.workouttracker.app', KEY = 'wt-proto-1', PORT = 9666;
const shots = join(app, 'android-test'); // screenshots, for looking at a failure
mkdirSync(shots, { recursive: true });

const sdk = process.env.ANDROID_HOME && join(process.env.ANDROID_HOME, 'platform-tools', process.platform == 'win32' ? 'adb.exe' : 'adb');
const adbPath = sdk && existsSync(sdk) ? sdk : 'adb';
const run = (...args) => execFileSync(adbPath, args, { maxBuffer: 1e9, timeout: 120000 });
// Only ever an emulator, never a phone that happens to be connected: the test deletes the app's data
const device = run('devices').toString().match(/^(emulator-\d+)\tdevice/m)?.[1];
if (!device) throw new Error('No running emulator found');
const adb = (...args) => run('-s', device, ...args);
const shell = command => adb('shell', command).toString().trim();
const wait = ms => new Promise(done => setTimeout(done, ms));

let failed = 0;
const check = (name, ok, detail = '') => { if (!ok) failed++; console.log((ok ? 'ok      ' : 'FAILED  ') + name + (detail === '' ? '' : ' (' + detail + ')')); };
const shot = name => writeFileSync(join(shots, name + '.png'), adb('exec-out', 'screencap', '-p'));
/** Repeats a question until the answer is yes, at most ms long */
const until = async (question, ms = 8000) => {
  for (const end = Date.now() + ms; ; await wait(200)) {
    if (await question()) return true;
    if (Date.now() > end) return false;
  }
};

let page, scale = 1, top = 0;
const errors = [];

/** Connects to the page inside the app */
async function connect() {
  let target;
  await until(async () => {
    try {
      adb('forward', `tcp:${PORT}`, 'localabstract:webview_devtools_remote_' + shell('pidof ' + ID));
      target = (await fetch(`http://127.0.0.1:${PORT}/json`).then(r => r.json())).find(t => t.url.includes('localhost'));
    } catch { /* not started yet */ }
    return target;
  }, 60000);
  if (!target) throw new Error('No connection to the app');
  const socket = new WebSocket(target.webSocketDebuggerUrl), open = new Map();
  await new Promise((done, fail) => { socket.onopen = done; socket.onerror = fail; });
  let number = 0;
  socket.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) { open.get(m.id)?.(m); open.delete(m.id); }
    else if (m.method == 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    else if (m.method == 'Runtime.consoleAPICalled' && m.params.type == 'error') errors.push(m.params.args.map(a => a.value ?? a.description).join(' '));
  };
  const send = (method, params = {}) => new Promise(done => { open.set(++number, done); socket.send(JSON.stringify({ id: number, method, params })); });
  await send('Runtime.enable');
  return {
    close: () => socket.close(),
    js: async expression => {
      const { result } = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      if (result.exceptionDetails) throw new Error(expression.slice(0, 80) + ': ' + result.exceptionDetails.exception?.description);
      return result.result.value;
    }
  };
}
const js = expression => page.js(expression);

/** Stops the app and opens it again */
async function restart() {
  page?.close();
  shell('am force-stop ' + ID);
  shell(`am start -W -n ${ID}/.MainActivity`);
  page = await connect();
  if (!await until(() => js(`!!document.querySelector('h1')&&document.readyState=='complete'`), 30000)) throw new Error('The app does not start');
  await wait(1200);
  scale = await js('devicePixelRatio');
  // Where the page begins below the status bar
  const web = shell('uiautomator dump /sdcard/ui.xml >/dev/null; cat /sdcard/ui.xml').match(/class="android\.webkit\.WebView"[^>]*bounds="\[\d+,(\d+)\]/);
  top = web ? web[1] / scale : 0;
}
const state = async () => JSON.parse(await js(`localStorage.getItem('${KEY}')`));
const visible = selector => js(`[...document.querySelectorAll(${JSON.stringify(selector)})].some(e => e.offsetParent)`);
const title = () => js(`document.querySelector('h1').textContent`);

/** Real tap on the first visible element that contains the text. Scrolls only if it is out of view */
async function tap(selector, text = '') {
  const find = `(async () => {
    const e = [...document.querySelectorAll(${JSON.stringify(selector)})].find(e => e.offsetParent && e.textContent.includes(${JSON.stringify(text)}));
    if (!e) return null;
    let r = e.getBoundingClientRect();
    if ((r.top < 90 || r.bottom > innerHeight - 130) && !e.closest('nav,.df,#pad,.rest')) {
      e.scrollIntoView({ block: 'center' });
      await new Promise(done => setTimeout(done, 350));
      r = e.getBoundingClientRect();
    }
    return [r.x + r.width / 2, r.y + r.height / 2];
  })()`;
  let place;
  if (!await until(async () => place = await js(find))) throw new Error('Not there: ' + selector + ' ' + text);
  shell(`input tap ${Math.round(place[0] * scale)} ${Math.round((place[1] + top) * scale)}`);
  await wait(600);
}
const back = async () => { shell('input keyevent 4'); await wait(600); };

/** The rest bar: how many there are, distance to what is below it, seconds left */
const bar = () => js(`(() => {
  const bars = document.querySelectorAll('.rest'), nav = document.querySelector('#nav').getBoundingClientRect(), pad = document.querySelector('#pad').getBoundingClientRect();
  if (!bars.length) return { count: 0 };
  const [m, s] = bars[0].querySelector('[data-rt]').textContent.split(':');
  return { count: bars.length, gap: Math.round((nav.height ? nav.top : pad.top) - bars[0].getBoundingClientRect().bottom), left: m * 60 + +s };
})()`);
const inPlace = b => b.count == 1 && b.gap == 0;
const alarms = () => (shell('dumpsys alarm').split('Removal history')[0].split('pending alarms')[1]?.match(/tag=\*walarm\*:de\.workouttracker\.app\/\.RestAlarmReceiver/g) || []).length;

async function test() {
  // An emulator stopped right after the last run may still have large type
  shell('settings put system font_scale 1.0');
  // Update over an older version, with entries
  shell(`pm uninstall ${ID} || true`);
  adb('install', process.argv[2] || APK);
  await restart();
  await js(`localStorage.clear();${readFileSync(join(app, 'scripts/sample-data.js'), 'utf8')};
    { const x = JSON.parse(localStorage.getItem('${KEY}')); x.set = { mass: 's', lang: 'de', einheit: 'kg', theme: 'light', pause: 180, wach: true, glocke: true, impuls: true }; localStorage.setItem('${KEY}', JSON.stringify(x)); } 1`);
  await js('location.reload()').catch(() => {});
  await wait(5500); // the WebView writes its storage to disk with a delay
  await restart();
  const before = await state();
  if (before.hist.length < 20) throw new Error('Sample data is missing');
  adb('install', '-r', APK);
  await restart();
  const after = await state();
  check('Update keeps workouts and body weight', JSON.stringify([before.hist, before.bw]) == JSON.stringify([after.hist, after.bw]), after.hist.length + ' workouts');
  shot('1-training');

  // Pages, settings, licenses
  await tap('nav button', 'Verlauf');
  check('History opens', await title() == 'Verlauf');
  await tap('[data-a="opt"]');
  check('Settings show the version', await js(`document.querySelector('#dlg').innerText.includes('Version ${versions()[0][0]}')`));
  await tap('[data-a="ueber"]');
  await tap('[data-a="liz"]');
  check('Licenses open', await until(() => js(`document.querySelector('#dlg').textContent.includes('SIL OPEN FONT LICENSE')`)));
  await back(); await back(); await back();
  check('Back button closes dialogs', !await visible('dialog[open]'));
  await tap('nav button', 'Übungen');
  await tap('.sortc > button');
  const menu = () => js(`(() => { const r = document.querySelector('.sortm:popover-open')?.getBoundingClientRect(); return r && r.width < innerWidth * .7 && r.height < innerHeight * .5; })()`);
  check('Sorting opens a small menu', await menu());
  shot('2-sorting');
  await back();
  check('Back button closes only the menu', !await menu() && await title() == 'Übungen');
  await tap('.sortc > button');
  await tap('.sortm button', 'Name A bis Z');
  check('Sorting is applied', !await menu() && (await state()).sort == 'az');
  await tap('.sortc > button');
  await tap('.sortm button', 'In letzter Zeit oft');
  await tap('[data-a="info:bank"]');
  check('Exercise shows its four images', await until(() => js(`(() => { const i = [...document.querySelectorAll('dialog .streif img')]; return i.length == 4 && i.every(x => x.naturalWidth); })()`)));
  shot('2-exercise');
  // Dragging the dialog down closes it, a short drag does not. Real touches, from the head and from the content
  const opened = () => js(`document.querySelector('#dlg').open`);
  const drag = async (y, by, ms) => { const p = v => Math.round(v * scale), x = await js('innerWidth / 2'); shell(`input swipe ${p(x)} ${p(y + top)} ${p(x)} ${p(y + by + top)} ${ms}`); await wait(700); };
  const headY = await js(`(() => { const r = document.querySelector('#dlg .dh').getBoundingClientRect(); return r.top + 14; })()`);
  await drag(headY, 60, 900);
  check('A short drag leaves the dialog open', await opened() && await js(`!document.querySelector('#dlg').style.transform`));
  await drag(headY, 90, 60);
  check('A short quick flick leaves the dialog open', await opened() && await js(`!document.querySelector('#dlg').style.transform`));
  await drag(headY + 200, 400, 500);
  check('Dragging the content down closes the dialog', !await opened() && await title() == 'Übungen');
  await tap('[data-a="info:bank"]');
  await drag(headY + 500, -300, 400);
  const inside = await js(`document.querySelector('#dlg .db').scrollTop`);
  await drag(headY + 200, 150, 400);
  check('Scrolled content scrolls instead of closing', inside > 0 && await opened() && await js(`document.querySelector('#dlg .db').scrollTop`) < inside);
  await drag(headY, 400, 500);
  check('Dragging the head closes the dialog', !await opened());
  // An exercise opened from another dialog: that one is behind it during the drag and stays where it was
  await tap('[data-a="info:bank"]');
  await tap('#dlg button', 'Ausführung');
  await tap('#dlg .db .li[data-a^="info:"]');
  await js(`(window.behind = 0, new MutationObserver(() => { const b = document.querySelector('.below .db'); if (b) behind = b.scrollTop; }).observe(document.querySelector('#dlg'), { attributes: true }))`);
  await drag(headY, 400, 500);
  await until(() => js(`document.querySelector('#dt').textContent == 'Bankdrücken'`)); // on a slow computer the upper dialog is still sliding out
  const scrolled = await js(`document.querySelector('#dlg .db').scrollTop`);
  check('The dialog below is visible while dragging and keeps its position', await opened() && await js(`document.querySelector('#dt').textContent`) == 'Bankdrücken' && scrolled > 0 && await js('behind') == scrolled && !await js(`!!document.querySelector('.below')`), scrolled + ' px');
  await back();

  // Workout
  await tap('nav button', 'Training');
  await tap('button', 'Leeres Workout starten');
  if (!await visible('[data-a="tog:bank"]')) await tap('button', 'Übung hinzufügen');
  for (const e of ['bank', 'klimm', 'curl']) await tap(`[data-a="tog:${e}"]`);
  await tap('[data-a="addpick"]');
  check('Three exercises in the workout', (await state()).w.items.length == 3);
  await tap('[data-a^="fld:0:0"]');
  for (const digit of ['1', '0', '5']) await tap('#pad button', digit);
  check('Weight typed on the number pad', (await state()).w.items[0].sets[0].kg == 105);
  await back();
  await tap('[data-a="chk:0:0"]');
  // Newly installed, so Android asks about notifications. On a slow computer that takes a while, and it covers the rest bar
  const asks = () => /permission/i.test(shell('dumpsys window | grep mCurrentFocus'));
  check('Android asks about notifications at the first rest', await until(asks, 20000));
  await back();
  await until(() => !asks());
  check('Set checked off', (await state()).w.items[0].sets[0].done == true);

  // Rest
  let b = await bar();
  check('Rest bar right above the navigation', inPlace(b), JSON.stringify(b));
  shot('3-rest');
  check('Android has the alarm for the end of the rest', alarms() == 1, alarms());
  // The saved end of the rest, because the seconds shown depend on how fast the computer is
  const end = async () => (await state()).rst.end;
  let planned = await end();
  await tap('.rest button', '+10');
  check('+10 adds ten seconds', await end() - planned == 10000, await end() - planned);
  planned = await end();
  await tap('.rest button', '−10');
  check('−10 takes ten seconds away', await end() - planned == -10000, await end() - planned);
  await tap('nav button', 'Verlauf');
  check('Rest bar on the other pages too', inPlace(await bar()));
  await tap('nav button', 'Workout');
  await tap('[data-a^="fld:0:1"]');
  check('Rest bar above the number pad', inPlace(await bar()));
  await back();
  await tap('.rest button', 'Überspringen');
  check('Skip removes bar and alarm', (await bar()).count == 0 && await until(() => alarms() == 0));

  // Finish
  await tap('[data-a="chk:0:1"]');
  check('Next set starts a new rest', (await bar()).count == 1);
  await tap('button', 'Beenden');
  await tap('dialog button', 'abhaken und speichern');
  check('Summary shows the record', await until(() => visible('dialog .sieg')));
  shot('4-summary');
  await tap('dialog .df button', 'Fertig');
  check('No rest bar after the workout', (await bar()).count == 0);
  await wait(5500);
  await restart();
  check('Workout still there after a restart', (await state()).hist.length == before.hist.length + 1);

  // Large type
  for (const size of ['1.3', '2.0']) {
    shell('settings put system font_scale ' + size);
    await wait(1200);
    await restart();
    const gap = await js(`Math.min(...[...document.querySelectorAll('.gs:not(.gz) .gb:not(.gm)')].map(g => {
      const r = document.createRange(); r.selectNodeContents(g.firstElementChild);
      return Math.round(g.querySelector('i').getBoundingClientRect().left - r.getBoundingClientRect().right); }))`);
    check(`Type at ${size * 100} %: words do not touch the bars`, gap >= 8 && gap < 1000, gap + ' px');
    shot('5-type-' + size);
  }
  check('No errors in the page', !errors.length, errors.join(' | '));
}

try {
  await test();
} catch (error) {
  check('Test ran to the end', false, error.message);
  try { shot('failure'); } catch { /* the emulator may be gone */ }
} finally {
  try { shell('settings put system font_scale 1.0'); } catch { /* the emulator may be gone */ }
  page?.close();
}
console.log(failed ? failed + ' failed' : 'All passed');
process.exit(failed ? 1 : 0);
