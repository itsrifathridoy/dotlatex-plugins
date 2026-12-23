import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { archive, bundles, metadata } from './bundles.js';

const output = new URL('../dist/', import.meta.url);
mkdirSync(output, { recursive: true });
const checksums = [];
for (const [client, files] of Object.entries(bundles())) {
  const name = 'dotlatex-' + client + '-' + metadata.version + '.zip';
  const bytes = archive(files);
  writeFileSync(new URL(name, output), bytes);
  checksums.push(createHash('sha256').update(bytes).digest('hex') + '  ' + name);
  console.log(name, bytes.length, 'bytes');
}
writeFileSync(new URL('SHA256SUMS', output), checksums.join('\n') + '\n');
