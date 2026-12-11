import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const bundle = fileURLToPath(new URL('catalog-assets/', root));
const output = fileURLToPath(new URL('public/catalog/', root));
const categories = JSON.parse(readFileSync(new URL('content/catalog.json', root), 'utf8'));
const missing = categories.flatMap(({ items }) => items
  .filter(({ image }) => image)
  .map(({ image }) => basename(image))
  .filter((name) => !existsSync(join(output, name))));

if (missing.length) {
  const temp = mkdtempSync(join(tmpdir(), 'extreme-catalog-'));
  try {
    const parts = readdirSync(bundle).filter((name) => /^\d{3}(?:-\d+)*\.part$/.test(name)).sort();
    const archive = join(temp, 'covers.tar.gz');
    writeFileSync(archive, Buffer.concat(parts.map((part) => readFileSync(join(bundle, part)))));
    const result = spawnSync('tar', ['-xzf', archive, '-C', temp], { stdio: 'inherit' });
    if (result.error || result.status !== 0) throw result.error || new Error('No se pudo extraer el catálogo.');
    mkdirSync(output, { recursive: true });
    for (const name of missing) copyFileSync(join(temp, name), join(output, name));
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}
