#!/usr/bin/env node
// Kiber-razvedka: yangi faol ekspluatatsiya qilinayotgan zaifliklarni (CISA KEV) topib, mavzu QORALAMASI sifatida
// content/added/<id>.json ga yozadi. Saytga ular faqat siz tasdiqlagach (fayl commit/PR merge) tushadi.
//
//   npm run scout                         # internetdan oladi
//   npm run scout -- --from fixture.json  # fayldan (sinov uchun)
//   --days 30 --max 5 --skip id1,id2 --out content/added
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { applyOverrides } from './lib/overrides.mjs';
import { KEV_URL, pickNew } from './lib/scout.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
};

const out = join(root, opt('out', 'content/added'));
const skip = new Set(opt('skip', '').split(',').filter(Boolean));
const days = Number(opt('days', '30'));
const max = Number(opt('max', '5'));
if (!Number.isFinite(days) || !Number.isFinite(max) || days < 1 || max < 1) {
  console.error('--days va --max musbat son bo‘lishi kerak');
  process.exit(2);
}

let feed;
const from = opt('from', '');
if (from) feed = JSON.parse(readFileSync(from, 'utf8'));
else {
  const res = await fetch(KEV_URL, { headers: { 'user-agent': 'cyber-encyclopedia-scout' }, signal: AbortSignal.timeout(30000) });
  if (!res.ok) {
    console.error(`Manba javob bermadi: HTTP ${res.status}`);
    process.exit(1);
  }
  feed = await res.json();
}

mkdirSync(out, { recursive: true });
const written = [];
for (const e of pickNew(feed.vulnerabilities, { skip, days, max })) {
  const file = join(out, `${e.id}.json`);
  if (existsSync(file)) continue;
  const doc = { version: 1, meta: { at: new Date().toISOString(), source: 'CISA KEV' }, add: [e] };
  applyOverrides([], { version: 1, add: doc.add }); // yaroqsiz bo‘lsa shu yerda to‘xtaydi
  writeFileSync(file, `${JSON.stringify(doc, null, 2)}\n`);
  written.push(e.id);
}
console.log(written.length ? `Yangi qoralamalar (${written.length}):\n - ${written.join('\n - ')}` : 'Yangi qoralama yo‘q.');
