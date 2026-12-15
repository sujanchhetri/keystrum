// Validates every language pack in web/packs: run `node tools/check-packs.mjs`
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('../web/', import.meta.url);
vm.runInThisContext(readFileSync(new URL('core.js', root), 'utf8'));
const { compile, tokenize, stroke, ROWS } = globalThis.KSCore;

const { packs } = JSON.parse(readFileSync(new URL('packs/index.json', root), 'utf8'));
let errors = 0;
const fail = (id, msg) => { errors++; console.log(`  ✗ ${id}: ${msg}`); };

for (const id of packs) {
  const p = JSON.parse(readFileSync(new URL(`packs/${id}.json`, root), 'utf8'));
  for (const f of ['id', 'language', 'native', 'layout', 'keys', 'words', 'sentences'])
    if (!(f in p)) fail(id, `missing "${f}"`);
  if (p.id !== id) fail(id, `id "${p.id}" does not match file name`);
  for (const k of Object.keys(p.keys)) if (!stroke(k)) fail(id, `unknown keystroke "${k}" in keys`);
  for (const [o, ks] of Object.entries(p.combos || {}))
    for (const k of ks) if (!stroke(k)) fail(id, `combo "${o}" uses unknown keystroke "${k}"`);
  const cp = compile(p);
  const check = (kind, t) => { const { bad } = tokenize(cp, t); if (bad.length) fail(id, `${kind} "${t}" has untypable: ${[...new Set(bad)].map(c => JSON.stringify(c)).join(' ')}`); };
  p.words.forEach(w => check('word', w));
  p.sentences.forEach(s => check('sentence', s));
  // how many words each row lesson can use
  const allowed = new Set([' ']); const counts = [];
  for (const r of ['home', 'top', 'bot']) {
    for (const c of ROWS[r]) allowed.add(c);
    counts.push(`${r}:${p.words.filter(w => tokenize(cp, w).units.every(u => u.ids.every(k => allowed.has(k)))).length}`);
  }
  console.log(`✓ ${id.padEnd(15)} ${p.words.length} words, ${p.sentences.length} sentences · row-lesson words ${counts.join(' ')}`);
}
if (errors) { console.log(`\n${errors} problem(s) found`); process.exit(1); }
console.log('\nAll packs OK');
