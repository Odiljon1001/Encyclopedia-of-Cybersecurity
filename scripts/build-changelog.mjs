// content/changelog.json + content/added/*.json (meta.at) -> src/data/changelog.generated.json
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
export const ACTIONS = ['added', 'updated', 'fixed', 'removed'];
const ID_RE = /^[a-z0-9][a-z0-9-]{2,80}$/;

export function buildChangelog(manual, added) {
  const problems = [];
  const items = [];
  const seen = new Set();
  const push = (where, it) => {
    if (typeof it !== 'object' || it === null) return problems.push(`${where}: obyekt bo‘lishi kerak`);
    if (typeof it.id !== 'string' || !ID_RE.test(it.id)) problems.push(`${where}.id: a-z, 0-9, «-» (3–81 belgi)`);
    else if (seen.has(it.id)) problems.push(`${where}.id: «${it.id}» takrorlangan`);
    else seen.add(it.id);
    if (typeof it.at !== 'string' || Number.isNaN(Date.parse(it.at)) || !/[zZ]|[+-]\d{2}:\d{2}$/.test(it.at)) problems.push(`${where}.at: vaqt mintaqali ISO sana kerak (masalan 2026-12-01T13:45:00+05:00)`);
    if (!ACTIONS.includes(it.action)) problems.push(`${where}.action: ${ACTIONS.join(', ')} dan biri`);
    if (typeof it.title !== 'string' || !it.title.trim() || it.title.length > 160) problems.push(`${where}.title: 1–160 belgi`);
    if (typeof it.text !== 'string' || it.text.length > 600) problems.push(`${where}.text: matn, 600 belgigacha`);
    if (it.to !== undefined && (typeof it.to !== 'string' || !it.to.startsWith('/') || it.to.startsWith('//'))) problems.push(`${where}.to: ichki havola («/» bilan boshlansin)`);
    items.push({ id: it.id, at: it.at, action: it.action, title: it.title, text: it.text ?? '', ...(it.to ? { to: it.to } : {}) });
  };
  (manual?.items ?? []).forEach((it, i) => push(`changelog.items[${i}]`, it));
  for (const a of added) push(`added/${a.file}`, a.item);
  if (problems.length) throw new Error(`Yangiliklar xatolari:\n - ${problems.join('\n - ')}`);
  return items.sort((x, y) => Date.parse(y.at) - Date.parse(x.at) || (x.id < y.id ? -1 : 1));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const manual = JSON.parse(readFileSync(join(root, 'content', 'changelog.json'), 'utf8'));
  if (manual.version !== 1) throw new Error('changelog.json: version 1 bo‘lishi kerak');
  const dir = join(root, 'content', 'added');
  const added = [];
  if (existsSync(dir)) {
    const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : e.name.endsWith('.json') ? [join(d, e.name)] : []));
    for (const full of walk(dir).sort()) {
      const f = full.slice(dir.length + 1);
      const doc = JSON.parse(readFileSync(full, 'utf8'));
      // Ichki papkadagi (tartiblangan) fayllar faqat meta.at bo‘lsa yangiliklarga tushadi; aks holda eski mavzular «yangi» bo‘lib qolmasin.
      if (!doc.meta?.at && f.includes('/')) continue;
      const at = doc.meta?.at ?? statSync(full).mtime.toISOString();
      for (const e of doc.add ?? []) added.push({ file: f, item: { id: `added-${e.id}`, at, action: 'added', title: `Yangi mavzu: ${e.n}`, text: String(e.ta ?? '').slice(0, 300), to: `/mavzu/${e.id}` } });
    }
  }
  const items = buildChangelog(manual, added);
  writeFileSync(join(root, 'src', 'data', 'changelog.generated.json'), JSON.stringify(items));
  console.log(`OK: ${items.length} ta yangilik`);
}
