// Tashqi manba (CISA KEV) yozuvlarini bizning mavzu formatiga o‘tkazadi. Tarmoqsiz, sof mantiq.
// Manba matni ISHONCHSIZ: HTML olib tashlanadi, uzunlik cheklanadi, id faqat CVE shaklidan hosil qilinadi.

export const KEV_URL = 'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json';
const CVE_RE = /^CVE-\d{4}-\d{4,7}$/;

export function clean(s, max = 500) {
  const t = String(s ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/"/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
  return t.length > max ? `${t.slice(0, max - 1)}…` : t;
}

export const entryId = (cve) => `kev-${cve.toLowerCase()}`;

/** Bitta KEV yozuvi -> `add` elementi; yaroqsiz bo‘lsa null. */
export function kevToEntry(v) {
  const cve = typeof v?.cveID === 'string' ? v.cveID.trim().toUpperCase() : '';
  if (!CVE_RE.test(cve)) return null;
  const added = /^\d{4}-\d{2}-\d{2}$/.test(v.dateAdded ?? '') ? v.dateAdded : '';
  const vendor = clean(v.vendorProject, 80);
  const product = clean(v.product, 80);
  const label = [vendor, product].filter(Boolean).join(' ') || 'noma’lum mahsulot';
  const ransom = v.knownRansomwareCampaignUse === 'Known';
  const entry = {
    id: entryId(cve),
    section: 'atk',
    n: `${cve}: ${label}`,
    yr: added.slice(0, 4),
    ta: `${label} mahsulotidagi ${cve} zaifligi hujumlarda faol ishlatilayotgani sababli AQSh CISA ro‘yxatiga kiritilgan. Avtomatik qoralama: manba matni inglizcha, tarjima va tekshiruvdan so‘ng tasdiqlang.`,
    L: 'C',
    t: 'Zaiflik va ekspluat', // typeMeta kaliti (mavjud tur nomi)
    davr: added ? `CISA KEV ro‘yxatiga ${added} da qo‘shilgan` : 'CISA KEV ro‘yxatiga yaqinda qo‘shilgan',
    zai: clean(v.vulnerabilityName, 200),
    mex: `CISA tavsifi (inglizcha): ${clean(v.shortDescription, 500)}`,
    hi: `CISA ko‘rsatmasi (inglizcha): ${clean(v.requiredAction, 300)}; Ishlab chiqaruvchining yangilanishini imkon qadar tez o‘rnating`,
    so: `Manba: https://nvd.nist.gov/vuln/detail/${cve}`,
  };
  if (ransom) entry.oqi = 'Bu zaiflik to‘lov dasturi (ransomware) hujumlarida ishlatilgani ma’lum.';
  return entry;
}

/** Yangi yozuvlar: oxirgi `days` kun, `skip` da yo‘q, eng yangisi birinchi, `max` tagacha. */
export function pickNew(vulns, { skip = new Set(), days = 30, max = 5, now = new Date() } = {}) {
  const limit = now.getTime() - days * 86400000;
  return (Array.isArray(vulns) ? vulns : [])
    .filter((v) => /^\d{4}-\d{2}-\d{2}$/.test(v?.dateAdded ?? '') && Date.parse(v.dateAdded) >= limit)
    .sort((a, b) => (a.dateAdded < b.dateAdded ? 1 : a.dateAdded > b.dateAdded ? -1 : 0))
    .map(kevToEntry)
    .filter((e) => e && !skip.has(e.id))
    .slice(0, max);
}
