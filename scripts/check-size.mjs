// Fails the build when the app grows past the budgets in docs/performance-budget.md.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const BUDGET = { jsGzip: 50 * 1024, totalGzip: 250 * 1024 };
const root = 'dist/app';

function* files(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* files(p);
    else yield p;
  }
}

let js = 0;
let total = 0;
for (const f of files(root)) {
  const size = gzipSync(readFileSync(f), { level: 9 }).length;
  total += size;
  if (f.endsWith('.js') && !f.endsWith('sw.js')) js += size;
  console.log(`${(size / 1024).toFixed(1).padStart(7)} KB  ${f}`);
}
console.log(`JavaScript: ${(js / 1024).toFixed(1)} KB gzip (budget ${BUDGET.jsGzip / 1024} KB)`);
console.log(`Whole app:  ${(total / 1024).toFixed(1)} KB gzip (budget ${BUDGET.totalGzip / 1024} KB)`);
if (js > BUDGET.jsGzip || total > BUDGET.totalGzip) {
  console.error('Over the performance budget. See docs/performance-budget.md.');
  process.exit(1);
}
