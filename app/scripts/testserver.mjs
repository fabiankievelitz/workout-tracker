// Serves the prototype locally with invented sample data as long as the storage is empty. Without data: /?leer
// Usage: node app/scripts/testserver.mjs [port]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, dirname, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { releaseFile } from './version.mjs';

const hier = dirname(fileURLToPath(import.meta.url)), wurzel = join(hier, '..', '..', 'prototype'), port = +process.argv[2] || 8124;
const ART = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
const daten = await readFile(join(hier, 'sample-data.js'), 'utf8');
createServer(async (q, a) => {
  try {
    const u = new URL(q.url, 'http://x'), datei = normalize(join(wurzel, u.pathname == '/' ? 'index.html' : decodeURIComponent(u.pathname)));
    if (!datei.startsWith(wurzel)) throw 0;
    let inhalt = u.pathname == '/js/data/release.js' ? releaseFile() : await readFile(datei);
    if (extname(datei) == '.html' && !u.searchParams.has('leer')) inhalt = String(inhalt).replace('<head>', () => '<head><script>' + daten + '</script>');
    a.writeHead(200, { 'Content-Type': ART[extname(datei)] || 'application/octet-stream', 'Cache-Control': 'no-store' }).end(inhalt);
  } catch { a.writeHead(404).end() }
}).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port));
