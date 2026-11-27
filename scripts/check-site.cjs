'use strict';
// Dependency-free integrity check for the static release and its 90-photo catalog.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const project = path.resolve(__dirname, '..');
const root = process.argv.includes('--dist') ? path.join(project, 'dist') : project;
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
assert.equal(new Set(ids).size, ids.length, 'Duplicate HTML IDs');
for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  const target = match[1];
  if (/^(https?:|data:)/.test(target)) continue;
  if (target.startsWith('#')) assert(ids.includes(target.slice(1)), `Missing anchor ${target}`);
  else assert(fs.existsSync(path.join(root, target.split('#')[0])), `Missing asset ${target}`);
}
for (const match of html.matchAll(/aria-(?:controls|labelledby|describedby)="([^"]+)"/g)) {
  for (const id of match[1].split(' ')) assert(ids.includes(id), `Missing ARIA target ${id}`);
}
assert.equal((html.match(/<h1\b/g) || []).length, 1, 'Exactly one main heading is required');
assert(html.includes('lang="pt-BR"'), 'Portuguese document language is required');
assert(html.includes('rel="canonical"'), 'Canonical URL must be retained');
assert(!/[\p{L}]\?[\p{L}]/u.test(html), 'Possible broken text encoding');
assert(!html.includes('\uFFFD'), 'Invalid UTF-8 replacement character');
const context = { window: {} };
for (const file of ['config.js', 'catalog.js']) vm.runInNewContext(fs.readFileSync(path.join(root, file), 'utf8'), context);
const catalog = context.window.VISION_CATALOG;
assert.equal(catalog.length, 90, 'The original 90 photos must remain available');
for (const item of catalog) {
  assert(fs.statSync(path.join(root, item.src)).size > 0, `Missing photo ${item.src}`);
  const thumbnail = item.src.replace('assets/', 'assets/thumbs/');
  assert(fs.statSync(path.join(root, thumbnail)).size > 0, `Missing thumbnail ${thumbnail}`);
  assert(item.title && item.category && item.origin, `Incomplete catalog item ${item.src}`);
}
for (const contact of Object.values(context.window.VISION_CONFIG.contacts)) {
  assert(/^55\d{10,11}$/.test(contact.number), 'Invalid WhatsApp number format');
}
const domain = context.window.VISION_CONFIG.domain;
const servicePages = fs.readdirSync(path.join(root, 'servicos')).filter(file => file.endsWith('.html')).map(file => 'servicos/' + file);
const indexed = ['index.html', ...servicePages];
const pages = [...indexed, '404.html', 'privacidade.html'];
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const titles = new Set();
const descriptions = new Set();
const sitemap = read('sitemap.xml');
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
assert.deepEqual(sitemapUrls.sort(), indexed.map(file => domain + (file === 'index.html' ? '' : file)).sort());
assert(read('robots.txt').includes('Sitemap: ' + domain + 'sitemap.xml'));
assert(!/^Disallow:\s*\/\s*$/mi.test(read('robots.txt')));
const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
const organization = graph['@graph'].find(entity => entity['@type'] === 'Organization');
assert.equal(organization.url, domain);
for (const contact of Object.values(context.window.VISION_CONFIG.contacts)) {
  const url = 'https://wa.me/' + contact.number;
  assert(organization.contactPoint.some(person => person.url === url && person.name === contact.name));
  assert(html.includes('href="' + url + '"') && html.includes(contact.name));
}
for (const file of pages) {
  const source = read(file);
  const pageUrl = domain + (file === 'index.html' ? '' : file);
  assert.equal((source.match(/<h1\b/g) || []).length, 1, file);
  assert(source.includes('lang="pt-BR"') && !source.includes('\uFFFD'), file);
  if (indexed.includes(file)) {
    assert(source.includes('<link rel="canonical" href="' + pageUrl + '">'), file);
    assert(!/noindex/i.test(source), file);
    titles.add(source.match(/<title>([^<]+)<\/title>/)[1]);
    descriptions.add(source.match(/<meta name="description" content="([^"]+)"/)[1]);
    if (file !== 'index.html') assert(html.includes('href="' + file + '"'), 'Missing homepage link to ' + file);
  } else {
    assert(source.includes('content="noindex"'), file);
  }
  for (const match of source.matchAll(/(?:src|href|property="og:image" content)="([^"]+)"/g)) {
    const url = new URL(match[1], pageUrl);
    if (url.origin !== new URL(domain).origin) continue;
    const relative = url.pathname.slice(1) || 'index.html';
    assert(fs.statSync(path.join(root, relative)).isFile(), file + ': ' + relative);
    if (url.hash && relative.endsWith('.html')) {
      assert(read(relative).includes('id="' + url.hash.slice(1) + '"'), file + ': ' + url.hash);
    }
  }
}
assert.equal(titles.size, indexed.length, 'Duplicate page titles');
assert.equal(descriptions.size, indexed.length, 'Duplicate page descriptions');
for (const match of sitemap.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)) {
  assert(match[1].startsWith(domain) && fs.existsSync(path.join(root, match[1].slice(domain.length))), match[1]);
}
for (const icon of JSON.parse(read('manifest.webmanifest')).icons) assert(fs.existsSync(path.join(root, icon.src)));
if (root !== project) {
  const routing = JSON.parse(fs.readFileSync(path.join(project, 'vercel.json'), 'utf8'));
  assert.equal(path.join(project, routing.outputDirectory), root);
  for (const file of ['package.json', 'vercel.json', 'README.md', 'server.cjs', 'scripts', '.vercel', '.git', '.qa']) {
    assert(!fs.existsSync(path.join(root, file)), 'Development file in production: ' + file);
  }
}
console.log(`OK: ${pages.length} páginas, ${indexed.length} URLs indexáveis, ${catalog.length} fotos com miniaturas, contatos, sitemap, links e referências ARIA.`);
