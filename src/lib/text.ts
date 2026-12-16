const APOSTROPHES = /[ʻʼ‘’'`]/g;
// eslint-disable-next-line no-control-regex
const CONTROL_CHARS = /[\u0000-\u001f\u007f-\u009f]/g;

/** Qidiruv uchun: kichik harf, apostroflarsiz (o‘, o', oʻ — bir xil). */
export function normalizeText(value: string | undefined | null): string {
  return String(value ?? '')
    .normalize('NFC')
    .toLowerCase()
    .replace(APOSTROPHES, '');
}

/** Foydalanuvchi kiritgan matnni tozalaydi: boshqaruv belgilarini olib tashlaydi, bo‘shliqlarni birlashtiradi. */
export function sanitizeText(value: string, maxLength = 200): string {
  return value
    .normalize('NFC')
    .replace(CONTROL_CHARS, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export function pluralize(count: number, noun: string): string {
  return `${count} ta ${noun}`;
}
