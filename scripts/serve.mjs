// Minimal static server for dist/ (local preview and QA). node scripts/serve.mjs [port]; AC_SERVE_ROOT=<dir> serves another folder
// Byte ranges are served for media, so <video> seeks and loops the way it does on the real host.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = process.env.AC_SERVE_ROOT ? resolve(process.env.AC_SERVE_ROOT) : join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4', '.webm': 'video/webm', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.pdf': 'application/pdf' };
export function serve(port = 4321) {
  return new Promise((res) => {
    const s = createServer(async (req, rsp) => {
      let p = join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
      try {
        if ((await stat(p)).isDirectory()) p = join(p, 'index.html');
        const b = await readFile(p), type = TYPES[extname(p)] || 'application/octet-stream';
        const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
        if (m && (m[1] || m[2])) {
          const start = m[1] ? +m[1] : Math.max(0, b.length - +m[2]), end = m[1] && m[2] ? Math.min(+m[2], b.length - 1) : b.length - 1;
          if (start >= b.length || start > end) { rsp.writeHead(416, { 'content-range': `bytes */${b.length}` }); rsp.end(); return; }
          rsp.writeHead(206, { 'content-type': type, 'accept-ranges': 'bytes', 'content-range': `bytes ${start}-${end}/${b.length}`, 'content-length': end - start + 1 });
          rsp.end(b.subarray(start, end + 1)); return;
        }
        rsp.writeHead(200, { 'content-type': type, 'accept-ranges': 'bytes', 'content-length': b.length }); rsp.end(b);
      } catch { rsp.writeHead(404, { 'content-type': TYPES['.html'] }); rsp.end(await readFile(join(ROOT, '404.html')).catch(() => 'Not found')); }
    }).listen(port, () => res(s));
  });
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const port = +process.argv[2] || 4321; await serve(port); console.log(`http://localhost:${port}`); }
