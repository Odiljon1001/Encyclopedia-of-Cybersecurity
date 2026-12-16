/**
 * Vosita logotiplari build vaqtida allowlist bilan tekshiriladi (scripts/build-data.mjs).
 * Bu yerda ikkinchi himoya qatlami: faqat sof <svg> belgilash bo‘lsa true.
 */
const FORBIDDEN = /<\s*(script|foreignObject|iframe|object|embed|style)|\son[a-z]+\s*=|javascript:|href\s*=|xlink:/i;

export function isSafeSvg(markup: string | undefined): markup is string {
  if (!markup) return false;
  const s = markup.trim();
  return s.startsWith('<svg') && s.endsWith('</svg>') && !FORBIDDEN.test(s);
}
