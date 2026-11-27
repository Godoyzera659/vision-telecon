'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = fs.realpathSync(path.resolve(__dirname, '..'));
const output = path.join(root, 'dist');
const publicFiles = new Set([
  'index.html', 'privacidade.html', '404.html', 'servicos.css', 'experience.css',
  'style.css', 'app.js', 'experience.js', 'catalog.js', 'config.js',
  'manifest.webmanifest', 'robots.txt', 'sitemap.xml'
]);
for (const file of fs.readdirSync(path.join(root, 'servicos'))) {
  if (file.endsWith('.html')) publicFiles.add('servicos/' + file);
}
// The /img/ redirects in vercel.json also support images shared from the original site.
for (const file of fs.readdirSync(path.join(root, 'assets', 'vision'))) {
  if (file.endsWith('.webp') || ['favicon.ico', 'favicon-192.png', 'favicon-512.png', 'prestag.png', 'whatsapp.png'].includes(file)) {
    publicFiles.add('assets/vision/' + file);
  }
}
const context = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'catalog.js'), 'utf8'), context);
for (const item of context.window.VISION_CATALOG) {
  if (!/^assets\/(?:vision|pda)\/[\w-]+\.webp$/.test(item.src)) throw Error('Caminho inválido no catálogo: ' + item.src);
  publicFiles.add(item.src);
  publicFiles.add(item.src.replace('assets/', 'assets/thumbs/'));
}
// Vercel builds into a fresh directory. For local rebuilds, only clear our own output.
if (fs.existsSync(output)) {
  if (fs.realpathSync(output) !== output || !fs.lstatSync(output).isDirectory()) {
    throw Error('O destino dist deve ser uma pasta local dentro do projeto.');
  }
  const previous = fs.readdirSync(output);
  if (previous.length && !previous.every(name => [...publicFiles].some(file => file.split('/')[0] === name))) {
    throw Error('A pasta dist contém arquivos fora da distribuição. Salve-os em outro local antes de compilar.');
  }
  fs.rmSync(output, { recursive: true });
}
fs.mkdirSync(output);
for (const file of publicFiles) {
  const target = path.join(output, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  if (file.endsWith('.html')) {
    const html = fs.readFileSync(path.join(root, file), 'utf8');
    // The source can also be opened from disk. Published links use the canonical home.
    fs.writeFileSync(target, html.replace(/href="(?:\.\.\/)?index\.html(?=[#"])/g, 'href="/'));
  } else {
    fs.copyFileSync(path.join(root, file), target);
  }
}
console.log(publicFiles.size + ' arquivos públicos preparados em dist.');
