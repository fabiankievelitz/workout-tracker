// Starts a muted, headless Edge with an empty profile and controls its page. Used by all tests in the browser, compare.mjs and readme-images.mjs.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const EDGE = process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
export const wait = ms => new Promise(r => setTimeout(r, ms));

export async function startEdge() {
  if (!existsSync(EDGE)) throw new Error('Edge not found: ' + EDGE);
  const profile = mkdtempSync(join(tmpdir(), 'workout-test-'));
  const edge = spawn(EDGE, ['--headless=new', '--mute-audio', '--remote-debugging-port=0', '--user-data-dir=' + profile, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
  const errors = []; // uncaught errors in the page
  const close = async () => {
    spawnSync('taskkill', ['/pid', String(edge.pid), '/T', '/F']);
    await wait(300);
    try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { /* Windows cleans up later */ }
  };
  try {
    const portFile = join(profile, 'DevToolsActivePort');
    for (let i = 0; i < 60 && !existsSync(portFile); i++) await wait(250);
    await wait(300);
    const port = readFileSync(portFile, 'utf8').split('\n')[0].trim();
    const target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type == 'page');
    const ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise(r => { ws.onopen = r; });
    let nr = 0; const open = new Map();
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { open.get(d.id)(d); open.delete(d.id); }
      else if (d.method == 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); };
    const cdp = (method, params = {}) => new Promise(r => { open.set(++nr, r); ws.send(JSON.stringify({ id: nr, method, params })); });
    const js = async e => { const r = await cdp('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true, userGesture: true });
      if (r.error) throw new Error(r.error.message);
      if (r.result.exceptionDetails) throw new Error(e.slice(0, 80) + ': ' + r.result.exceptionDetails.exception?.description); return r.result.result.value; };
    const until = async (e, ms) => { const t = Date.now(); while (Date.now() - t < ms) { if (await js(e).catch(() => false)) return true; await wait(200); } return false; };
    await cdp('Page.enable'); await cdp('Runtime.enable');
    await cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    return { cdp, js, until, errors, close };
  } catch (e) { await close(); throw e; }
}
