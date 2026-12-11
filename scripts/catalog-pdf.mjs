import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = new URL('../', import.meta.url);
const readJson = (name) => JSON.parse(readFileSync(new URL(name, root), 'utf8'));
const site = readJson('content/site.json');
const catalog = readJson('content/catalog.json');
const escape = (text) => String(text).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
const asset = (path) => escape(new URL(`public/${path.replace(/^\//, '')}`, root).href);
const destination = fileURLToPath(new URL(`public${site.catalog.pdf}`, root));
const brand = `${escape(site.brand.first)} <strong>${escape(site.brand.accent)}</strong>`;
const sheets = [];

for (const category of catalog) {
  const namesOnly = category.items.every((item) => !item.image);
  const batchSize = namesOnly ? 54 : 16;
  for (let offset = 0; offset < category.items.length; offset += batchSize) {
    sheets.push({ category, namesOnly, items: category.items.slice(offset, offset + batchSize) });
  }
}

const index = catalog.map(({ id, label, items }) => {
  const firstPage = sheets.findIndex(({ category }) => category.id === id);
  return `<li><a href="#${escape(id)}">${escape(label)} <small>${items.length}</small></a><span>${firstPage + 2}</span></li>`;
}).join('');

const pages = sheets.map(({ category, namesOnly, items }, index) => {
  const firstPage = sheets[index - 1]?.category.id !== category.id;
  const entries = items.map(({ title, image }) => (
    `<li><span>${escape(title)}</span>${image ? `<img src="${asset(image)}" alt="">` : ''}</li>`
  )).join('');
  return `<section class="sheet"${firstPage ? ` id="${escape(category.id)}"` : ''}>
    <header><span class="brand">${brand}</span><span>${escape(site.catalog.title)}</span></header>
    <h2>${escape(category.label)}</h2>
    <ul class="${namesOnly ? 'names' : 'covers'}">${entries}</ul>
    <footer>${index + 2} / ${sheets.length + 1}</footer>
  </section>`;
}).join('');

const html = `<!doctype html>
<html lang="${escape(site.language)}">
<meta charset="utf-8">
<title>${escape(site.catalog.title)}</title>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; }
  body { margin: 0; color: #141414; font: 10pt Arial, sans-serif; }
  .sheet { width: 210mm; height: 296mm; padding: 11mm 12mm; position: relative; }
  .sheet + .sheet { break-before: page; }
  header { display: flex; justify-content: space-between; align-items: center; border-bottom: .7mm solid ${site.theme.accent}; padding-bottom: 3mm; }
  .brand { font-weight: 900; font-style: italic; font-size: 15pt; }
  .brand strong { color: ${site.theme.accent}; }
  h1, h2 { margin: 5mm 0 3mm; }
  h1 { font-size: 30pt; }
  h2 { font-size: 22pt; }
  ul { list-style: none; padding: 0; margin: 0; }
  .cover { background: ${site.theme.background}; color: ${site.theme.text}; padding: 15mm; }
  .cover .brand { font-size: 30pt; }
  .hero { display: block; width: 100%; height: 100mm; object-fit: cover; margin: 8mm 0; }
  .index li { display: flex; justify-content: space-between; padding: 3mm 0; border-bottom: .2mm solid #555; }
  .index a { color: inherit; text-decoration: none; font-weight: bold; }
  .index small { padding-left: 2mm; color: ${site.theme.muted}; }
  .contact { margin-top: 8mm; color: ${site.theme.muted}; }
  .covers { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 3mm 2mm; }
  .covers li { height: 58mm; display: grid; align-content: end; gap: 1mm; padding: 1.4mm; border: .2mm solid #ddd; overflow-wrap: anywhere; font-size: 8pt; font-weight: bold; }
  .covers img { display: block; width: 100%; height: 41mm; object-fit: contain; background: #f3f3f3; }
  .names { columns: 2; column-gap: 9mm; }
  .names li { break-inside: avoid; border-bottom: .2mm solid #ddd; padding: 2mm 0; overflow-wrap: anywhere; }
  footer { position: absolute; bottom: 7mm; right: 12mm; color: #555; }
</style>
<body>
  <section class="sheet cover">
    <div class="brand">${brand}</div>
    <h1>${escape(site.catalog.title)}</h1>
    <img class="hero" src="${asset(site.hero.image.src)}" alt="${escape(site.hero.image.alt)}">
    <h2>${escape(site.catalog.index)}</h2>
    <ul class="index">${index}</ul>
    <p class="contact">${escape(site.contact.whatsapp.label)} · ${escape(site.contact.whatsapp.displayNumber)} &nbsp; | &nbsp; ${escape(site.contact.phone.name)} · ${escape(site.contact.phone.displayNumber)}</p>
  </section>
  ${pages}
</body>
</html>`;

const folder = mkdtempSync(join(tmpdir(), 'extreme-copy-pdf-'));
try {
  const htmlPath = join(folder, 'catalog.html');
  writeFileSync(htmlPath, html);
  const result = spawnSync(process.env.CHROMIUM || 'chromium', [
    '--headless', '--disable-gpu', '--no-pdf-header-footer', '--disable-background-networking',
    `--user-data-dir=${join(folder, 'profile')}`, `--print-to-pdf=${destination}`,
    pathToFileURL(htmlPath).href,
  ], { encoding: 'utf8' });
  if (result.error || result.status !== 0) {
    throw result.error || new Error(result.stderr || 'Chromium could not generate the PDF.');
  }
  console.log(destination);
} finally {
  rmSync(folder, { recursive: true, force: true });
}
