// content/overrides.json ni asosiy mavzular ro‘yxatiga qo‘llaydi va qat’iy tekshiradi.
// Xato bo‘lsa, barcha muammolarni bitta xabarda ko‘rsatib, build ni to‘xtatadi.

export const EDITABLE = ['n', 'yr', 'ta', 'tl', 'cat', 'kim', 'L', 't', 'davr', 'tas', 'kel', 'mua', 'zai', 'mex', 'oqi', 're', 'hi', 'so', 'key', 'qat', 'qan', 'qay', 'afz', 'kam', 'mis', 'g', 'm', 'fo', 'es', 'odd'];
export const SECTIONS = ['atk', 'crypt', 'proto', 'fw', 'tl', 'fund', 'std'];
export const ID_RE = /^[a-z0-9][a-z0-9-]{2,60}$/;
export const MAX_LEN = 5000;

const yearOf = (yr) => {
  const m = /\d{4}/.exec(String(yr ?? ''));
  return m ? Number(m[0]) : 0;
};

function checkFields(where, obj, problems, { partial }) {
  if (typeof obj !== 'object' || obj === null || Array.isArray(obj)) {
    problems.push(`${where}: obyekt bo‘lishi kerak`);
    return;
  }
  for (const [k, v] of Object.entries(obj)) {
    if (k === 'id' || k === 'section') continue;
    if (k === 'ma') {
      if (!Array.isArray(v) || !v.every((x) => typeof x === 'string' && x.length <= 500)) problems.push(`${where}.ma: satrlar massivi bo‘lishi kerak`);
      continue;
    }
    if (k === 'sv') {
      if (!Array.isArray(v) || v.length !== 2 || !v.every((x) => typeof x === 'string' && x.trim() !== '' && x.length <= MAX_LEN)) problems.push(`${where}.sv: [savol, javob] shaklida 2 ta matn bo‘lishi kerak`);
      continue;
    }
    if (!EDITABLE.includes(k)) {
      problems.push(`${where}: ruxsat etilmagan maydon «${k}»`);
      continue;
    }
    if (typeof v !== 'string') problems.push(`${where}.${k}: matn bo‘lishi kerak`);
    else if (v.length > MAX_LEN) problems.push(`${where}.${k}: ${MAX_LEN} belgidan uzun`);
    else if (!partial && k === 'n' && !v.trim()) problems.push(`${where}.n: bo‘sh bo‘lmasligi kerak`);
  }
}

export function applyOverrides(entries, ov) {
  const problems = [];
  if (!ov || typeof ov !== 'object' || ov.version !== 1) throw new Error('overrides.json: version 1 bo‘lishi kerak');
  const edit = ov.edit ?? {};
  const add = ov.add ?? [];
  const hide = ov.hide ?? [];
  if (typeof edit !== 'object' || Array.isArray(edit)) problems.push('edit: obyekt bo‘lishi kerak');
  if (!Array.isArray(add)) problems.push('add: massiv bo‘lishi kerak');
  if (!Array.isArray(hide)) problems.push('hide: massiv bo‘lishi kerak');
  if (problems.length) throw new Error(problems.join('\n'));

  const byId = new Map(entries.map((e) => [e.id, e]));

  for (const [id, patch] of Object.entries(edit)) {
    const e = byId.get(id);
    if (!e) {
      problems.push(`edit: «${id}» topilmadi`);
      continue;
    }
    checkFields(`edit.${id}`, patch, problems, { partial: true });
    if (typeof patch !== 'object' || patch === null) continue;
    for (const [k, v] of Object.entries(patch)) {
      if (k === 'id' || k === 'section') continue;
      if ((k === 'n' || k === 'ta') && typeof v === 'string' && !v.trim()) problems.push(`edit.${id}.${k}: bo‘sh bo‘lmasligi kerak`);
    }
  }
  for (const id of hide) if (!byId.has(id)) problems.push(`hide: «${id}» topilmadi`);

  const newIds = new Set();
  add.forEach((a, i) => {
    const where = `add[${i}]`;
    if (typeof a !== 'object' || a === null) return problems.push(`${where}: obyekt bo‘lishi kerak`);
    if (typeof a.id !== 'string' || !ID_RE.test(a.id)) problems.push(`${where}.id: a-z, 0-9 va «-», 3–61 belgi`);
    else if (byId.has(a.id) || newIds.has(a.id)) problems.push(`${where}.id: «${a.id}» allaqachon bor`);
    else newIds.add(a.id);
    if (!SECTIONS.includes(a.section)) problems.push(`${where}.section: ${SECTIONS.join(', ')} dan biri`);
    checkFields(where, a, problems, { partial: false });
    if (typeof a.n !== 'string' || !a.n.trim()) problems.push(`${where}.n: majburiy`);
    if (typeof a.ta !== 'string' || !a.ta.trim()) problems.push(`${where}.ta: majburiy`);
  });

  if (problems.length) throw new Error(`content/overrides.json xatolari:\n - ${problems.join('\n - ')}`);

  const hidden = new Set(hide);
  const out = entries
    .filter((e) => !hidden.has(e.id))
    .map((e) => {
      const patch = edit[e.id];
      if (!patch) return e;
      const next = { ...e };
      for (const [k, v] of Object.entries(patch)) {
        if (k === 'id' || k === 'section') continue;
        if (v === '' && k !== 'n' && k !== 'ta') delete next[k];
        else next[k] = v;
      }
      if ('yr' in patch) next.y = yearOf(next.yr);
      return next;
    });

  for (const a of add) {
    const e = { section: a.section, y: yearOf(a.yr) };
    e.id = a.id;
    for (const k of EDITABLE) if (typeof a[k] === 'string' && a[k].trim() !== '') e[k] = a[k];
    if (Array.isArray(a.ma)) e.ma = a.ma;
    if (Array.isArray(a.sv) && a.sv.length === 2) e.sv = [a.sv[0], a.sv[1]];
    out.push(e);
  }
  return out;
}
