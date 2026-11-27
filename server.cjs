'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const preview = process.argv.includes('--dist');
const base = preview ? path.join(__dirname, 'dist') : __dirname;
if (preview && !fs.existsSync(path.join(base, 'index.html'))) {
  console.error('Execute npm run build antes de abrir a prévia.');
  process.exit(1);
}
const firstPort = Number(process.env.PORT) || 5500;
let port = firstPort;
const mime = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png',
  '.ico': 'image/x-icon', '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json',
  '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8'
};
const server = http.createServer((req, res) => {
  try {
    if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405).end(); return; }
    const url = new URL(req.url, 'http://localhost');
    const pathname = decodeURIComponent(url.pathname);
    if (preview && pathname === '/index.html') {
      res.writeHead(308, { Location: '/' + url.search }).end(); return;
    }
    const rel = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
    const full = path.resolve(base, rel);
    if (!full.startsWith(base + path.sep) || !mime[path.extname(full)] || !fs.existsSync(full) || !fs.statSync(full).isFile()) {
      res.writeHead(404, { 'Content-Type': mime['.html'] });
      if (req.method === 'HEAD') res.end(); else fs.createReadStream(path.join(base, '404.html')).pipe(res);
      return;
    }
    res.writeHead(200, { 'Content-Type': mime[path.extname(full)], 'X-Content-Type-Options': 'nosniff' });
    if (req.method === 'HEAD') res.end(); else fs.createReadStream(full).pipe(res);
  } catch { res.writeHead(400).end('Bad request'); }
});
server.on('error', error => {
  if (error.code === 'EADDRINUSE' && !process.env.PORT && port < firstPort + 10) {
    port++;
    server.listen(port, '127.0.0.1');
  } else {
    console.error(`Não foi possível iniciar o servidor na porta ${port}: ${error.code}.`);
    process.exitCode = 1;
  }
});
server.on('listening', () => console.log(`Vision Telecom V2: http://localhost:${port}`));
server.listen(port, '127.0.0.1');
