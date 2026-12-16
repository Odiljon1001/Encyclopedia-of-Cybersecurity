// legacy/cyberedu-data.js  ->  src/data/scenarios.generated.json, src/data/codeLibrary.generated.json
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const code = readFileSync(join(root, 'legacy', 'cyberedu-data.js'), 'utf8');
const win = {};
new Function('window', code)(win);
const D = win.CYBER_DATA;
if (!D) throw new Error('CYBER_DATA topilmadi');

const strip = (s) => s.replace(/^\s*\d+\)\s*/, '').trim();
const scenarios = D.scenarios.map((s) => {
  if (!Number.isInteger(s.correct) || s.correct < 0 || s.correct >= s.options.length) throw new Error(`Noto‘g‘ri javob: ${s.id}`);
  return { id: s.id, title: s.title.uz, brief: s.brief.uz, options: s.options.map((o) => strip(o.uz)), correct: s.correct };
});

// Tekshiruvdan keyin tuzatilgan misollar (asl nusxada qattiq yozilgan kalit va noto‘g‘ri tavsif bor edi)
const OVERRIDES = {
  'CODE-03': {
    desc: 'SHA-256 xeshi va HMAC-SHA256: xabar yaxlitligini tasodifiy kalit bilan tekshirish (doimiy vaqtli taqqoslash).',
    code: readFileSync(join(root, 'legacy', 'code03.py'), 'utf8').trimEnd(),
  },
  'CODE-05': {
    desc: 'Asosiy firewall qoidalari (UFW) va sysctl bilan yadro tarmoq himoyasi.',
    afterSetLine: '# DIQQAT: masofaviy serverda avval 22-port ruxsat etilganini tekshiring, aks holda ulanishni yo‘qotasiz.\n',
  },
};
const codeLibrary = D.codeLibrary.map((c) => {
  const o = OVERRIDES[c.id] ?? {};
  return {
    id: c.id,
    lang: c.lang,
    title: c.title.uz,
    desc: o.desc ?? c.desc.uz,
    code: o.code ?? (o.afterSetLine ? c.code.replace('set -euo pipefail\n', `set -euo pipefail\n\n${o.afterSetLine}`) : c.code),
  };
});

writeFileSync(join(root, 'src', 'data', 'scenarios.generated.json'), JSON.stringify(scenarios));
writeFileSync(join(root, 'src', 'data', 'codeLibrary.generated.json'), JSON.stringify(codeLibrary));
console.log(`OK: ${scenarios.length} stsenariy, ${codeLibrary.length} kod namunasi`);
