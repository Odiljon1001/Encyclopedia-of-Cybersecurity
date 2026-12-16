// legacy/data.js  ->  src/data/content.generated.json
// Manba fayl o‘zgarganda: npm run data
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { applyOverrides } from './lib/overrides.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const code = readFileSync(join(root, 'legacy', 'data.js'), 'utf8');

const src = new Function(
  `${code}; return { D, FW, TL, CRYPT, FUND, STD, GLOSS, LABS, TYPES, FWCATS, TLCATS, CRYPTCATS, FUNDCATS, STDCATS, TM, CATS };`,
)();

// Protokollar bo‘limi va qo‘shimcha kripto mavzular (legacy/protocols.json)
const extra = JSON.parse(readFileSync(join(root, 'legacy', 'protocols.json'), 'utf8'));

const SAFE_TAGS = new Set(['svg', 'g', 'path', 'circle', 'rect', 'ellipse', 'line', 'polyline', 'polygon', 'defs', 'lineargradient', 'stop', 'text', 'tspan', 'clippath', 'title']);
function isSafeSvg(s) {
  if (typeof s !== 'string' || !s.trim().toLowerCase().startsWith('<svg')) return false;
  if (/\bon\w+\s*=|javascript:|<script|<foreignobject|<iframe|<style|href\s*=|xlink:/i.test(s)) return false;
  const tags = [...s.matchAll(/<\/?\s*([a-zA-Z][\w:-]*)/g)].map((m) => m[1].toLowerCase());
  return tags.every((t) => SAFE_TAGS.has(t));
}

const bySection = { atk: src.D, crypt: [...src.CRYPT, ...extra.crypt], proto: extra.proto, fw: src.FW, tl: src.TL, fund: src.FUND, std: src.STD };
const STR = ['id', 'n', 'yr', 'ta', 'tl', 'cat', 'kim', 'L', 't', 'davr', 'tas', 'kel', 'mua', 'zai', 'mex', 'oqi', 're', 'hi', 'so', 'key', 'qat', 'qan', 'qay', 'afz', 'kam', 'mis', 'g', 'm', 'fo', 'es', 'odd'];

const baseEntries = [];
const warnings = [];
for (const [section, list] of Object.entries(bySection)) {
  for (const d of list) {
    const e = { section, y: Number.isFinite(d.y) ? d.y : 0 };
    for (const f of STR) if (typeof d[f] === 'string' && d[f].trim() !== '') e[f] = d[f];
    if (Array.isArray(d.ma)) e.ma = d.ma.filter((x) => typeof x === 'string');
    if (Array.isArray(d.sv) && d.sv.length === 2) e.sv = [String(d.sv[0]), String(d.sv[1])];
    if (d.logo) {
      if (isSafeSvg(d.logo)) e.logo = d.logo;
      else warnings.push(`logo olib tashlandi (xavfli yoki noma’lum teg): ${d.id}`);
    }
    if (!e.id || !e.n || !e.ta) warnings.push(`majburiy maydon yo‘q: ${section}/${e.id ?? '?'}`);
    baseEntries.push(e);
  }
}

// Qo‘lda tahrirlar: content/overrides.json (tahrirlash, qo‘shish, yashirish)
const overrides = JSON.parse(readFileSync(join(root, 'content', 'overrides.json'), 'utf8'));
// Tasdiqlangan yangi mavzular: content/added/*.json (har biri {version:1, add:[...]}); faqat `add` qabul qilinadi.
const addedDir = join(root, 'content', 'added');
if (existsSync(addedDir)) {
  // content/added/<bo‘lim>/<mavzu-id>.json — har bir mavzu alohida fayl (ichki papkalar ham o‘qiladi).
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : e.name.endsWith('.json') ? [join(dir, e.name)] : []));
  for (const full of walk(addedDir).sort()) {
    const f = full.slice(addedDir.length + 1);
    const doc = JSON.parse(readFileSync(full, 'utf8'));
    if (doc.version !== 1 || Object.keys(doc).some((k) => k !== 'version' && k !== 'add' && k !== 'meta')) throw new Error(`content/added/${f}: faqat {version:1, add:[...], meta?} qabul qilinadi`);
    overrides.add = [...(overrides.add ?? []), ...(doc.add ?? [])];
  }
}
// Qo‘shimcha atamalar: content/glossary-added.json — {version:1, add:[{a, d}]}; mavjud atama (a bo‘yicha) qayta yozilmaydi.
const glossaryAdded = [];
const glossaryFile = join(root, 'content', 'glossary-added.json');
if (existsSync(glossaryFile)) {
  const g = JSON.parse(readFileSync(glossaryFile, 'utf8'));
  if (g.version !== 1 || !Array.isArray(g.add)) throw new Error('content/glossary-added.json: {version:1, add:[{a,d}]} bo‘lishi kerak');
  for (const t of g.add) {
    if (typeof t?.a !== 'string' || typeof t?.d !== 'string' || !t.a.trim() || !t.d.trim()) throw new Error(`glossary-added.json: noto‘g‘ri yozuv ${JSON.stringify(t)}`);
    glossaryAdded.push({ a: t.a.trim(), d: t.d.trim() });
  }
}
const entries = applyOverrides(baseEntries, overrides);
const seen = new Set();
for (const e of entries) {
  if (seen.has(e.id)) throw new Error(`Dublikat ID: ${e.id}`);
  seen.add(e.id);
}

const out = {
  entries,
  categories: {
    atk: src.TYPES,
    crypt: src.CRYPTCATS,
    proto: extra.protoCats,
    fw: src.FWCATS,
    tl: src.TLCATS,
    fund: src.FUNDCATS,
    std: src.STDCATS,
  },
  typeMeta: src.TM,
  catMeta: src.CATS,
  glossary: (() => {
    const base = src.GLOSS.map((g) => ({ a: g.a, d: g.d }));
    const have = new Set(base.map((g) => g.a.toUpperCase()));
    const extra = glossaryAdded.filter((g) => !have.has(g.a.toUpperCase()));
    return [...base, ...extra];
  })(),
  labs: src.LABS.map((l) => ({
    id: l.id, t: l.t, sim: l.sim, lvl: l.lvl, scene: l.scene, q: l.q,
    opts: l.opts, ans: l.ans, why: l.why, exp: l.exp, hint: l.hint,
  })),
};

writeFileSync(join(root, 'src', 'data', 'content.generated.json'), JSON.stringify(out));
console.log(`OK: ${entries.length} mavzu, ${out.glossary.length} atama, ${out.labs.length} mashq`);
warnings.forEach((w) => console.warn('!', w));
