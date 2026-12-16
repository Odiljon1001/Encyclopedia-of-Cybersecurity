import { normalizeText } from './text';

/**
 * «Himoya» ro‘yxatidagi so‘zni (masalan, «EDR», «MFA», «tarmoq segmentatsiyasi») shu himoya
 * qanday ishlashini tushuntiradigan mavjud mavzuga bog‘laydi. Qoidalar tartibi muhim: birinchi mos kelgani olinadi.
 * Mavzu ID lari testda mavjudligi tekshiriladi.
 */
export const DEFENSE_RULES: readonly (readonly [RegExp, string])[] = [
  // Aniq (tor) qoidalar — kengroqlaridan oldin turishi kerak.
  [/dmarc|\bspf\b|dkim|domen himoyasi/, 'proto-email-auth'],
  [/dynamic arp|\bdai\b|arp inspection|dhcp snooping|port security/, 'arp-spoofing'],
  [/\bdoh\b|\bdot\b/, 'encrypted-dns-doh-dot-doq'],
  [/source port|port va id/, 'dns-spoofing-cache-poisoning'],
  [/802\.?1x/, 'proto-8021x'],
  [/x-frame|frame-ancestors|clickjack/, 'clickjacking'],
  [/samesite|csrf/, 'csrf-cross-site-request-forgery'],
  [/fido2|passkey/, 'fido2-passkeys-oauth21'],
  [/number matching|raqam moslashtir/, 'mfa-fatigue'],
  [/credential guard|ntlm|\blaps\b|lsass/, 'pass-the-hash'],
  [/prepared statement|parametrlashtirilgan|\borm\b|\bsql\b/, 'sql-injection'],
  [/deserializ|serializatsiya|sodda format/, 'insecure-deserialization'],
  [/algoritmni serverda|none ni rad|rs256|\bjwt\b/, 'jwt-attacks'],
  [/lock file|registr yoki scope|ichki paket/, 'dependency-confusion'],
  [/captcha|urinishlarni cheklash|urinishlar sonini/, 'brute-force-credential-stuffing'],
  [/stack canary|\baslr\b|\bdep\b|xavfsiz tillar|chegara tekshiruvi|kompilyator himoya/, 'buffer-overflow'],
  [/shell chaqirmaslik|argumentlarni massiv/, 'command-injection'],
  [/uuid|avtorizatsiya testlari|avtomatlashtirilgan sorovlar/, 'idor-broken-access-control'],
  [/oldindan kelishilgan|shoshilinch sorov/, 'deepfake-fraud'],
  [/\bhsts\b/, 'proto-https'],
  [/\brdp\b|\bnla\b/, 'proto-rdp'],
  [/\bedr\b|endpoint|antivirus/, 'tl-edr'],
  [/\bmfa\b|\b2fa\b|ikki bosqichli|kop faktorli|multi.?factor/, 'tl-mfa'],
  [/\bwaf\b|web application firewall/, 'fw-waf'],
  [/segment|ajrat|izolyats|mikrosegment/, 'fw-segmentation'],
  [/\bdmz\b/, 'fw-dmz'],
  [/\bids\b|\bips\b|bosqinni aniqlash/, 'tl-ids'],
  [/\bsiem\b|monitoring|jurnal|\blog|kuzat|nazorat qilish/, 'tl-siem'],
  [/firewall|brandmauer|trafikni filtr|trafik filtr|filtrlash/, 'fw-nima'],
  [/zaxira|backup|rezerv/, 'fund-backup'],
  [/hodisa.*javob|incident|javob reja/, 'fund-ir'],
  [/eng kam imtiyoz|least privilege|imtiyoz/, 'fund-least'],
  [/zero.?trust|nol ishonch/, 'fund-zerotrust'],
  [/code signing|raqamli imzo|imzo/, 'crypt-sign'],
  [/\bmd5\b/, 'crypt-md5'],
  [/tls|\bssl\b|sertifikat/, 'crypt-tls'],
  [/\bssh\b/, 'crypt-ssh'],
  [/\bvpn\b/, 'tl-vpn'],
  [/parol menejer|password manager/, 'tl-pm'],
  [/parol|bcrypt|argon|\bsalt\b/, 'crypt-pw'],
  [/shifr|encrypt/, 'crypt-intro'],
  [/\bdlp\b|usb|malumot chiqib|ma.?lumotlar chiqib/, 'dlp-data-loss-prevention'],
  [/biometr/, 'biometric-acquisition'],
  [/fishing|phishing|ogohlantir|oqitish|trening|ijtimoiy muhandis|xodimlarni/, 'fund-social'],
  [/pochta|e-?mail|elektron xat/, 'proto-smtp'],
  [/sbom|tuzatish|eski qurilma|eski tizim|yangila|yamash|patch|update|zaiflik|\bcve\b|ms17|smbv1|kutubxona/, 'fund-cve'],
  [/inventar|aktiv|risk|baholash/, 'fund-risk'],
  [/\bdns\b/, 'proto-dns'],
  [/ddos|cdn|anycast|tarmoq sigimi|tarmoq/, 'fund-net'],
  [/hodisa|rejasi|favqulodda|muvofiqlashtirish|xabar berish/, 'fund-ir'],
  [/huquq|ruxsat|kirishni|kirishlarni|hisob|sessiya|ishonchni bekor|ikki kishi|tasdiq/, 'fund-authn-authz'],
  [/keraksiz|ochiq .*xizmat|portlarni|ruxsat royxat|allowlist|skript|makros|bloklash|chiqish trafig|masofaviy boshqaruv/, 'fw-default-deny'],
  [/taminot zanjir|build|manba kod|qaramlik|ishlab chiqish|vositalarini faqat rasmiy|ochiq kod|versiyalardan/, 'fund-defense'],
  [/audit|tekshirish|belgilarini/, 'tl-siem'],
  [/himoya.*chuqur|defense in depth|qatlamli/, 'fund-defense'],
];

export interface DefenseTarget {
  to: string;
}

/** Himoya yorlig‘i uchun havola: mos mavzu → `/mavzu/<id>`, bo‘lmasa lug‘atdagi aniq atama, aks holda `null` (oddiy matn). */
export function defenseTarget(label: string, selfId: string, glossaryTerms: readonly string[] = []): DefenseTarget | null {
  const n = normalizeText(label);
  for (const [re, id] of DEFENSE_RULES) {
    if (re.test(n)) return id === selfId ? null : { to: `/mavzu/${id}` };
  }
  const term = glossaryTerms.find((t) => normalizeText(t) === n);
  return term ? { to: `/lugat?q=${encodeURIComponent(term)}` } : null;
}
