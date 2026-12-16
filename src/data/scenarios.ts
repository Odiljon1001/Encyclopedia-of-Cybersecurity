import raw from './scenarios.generated.json';

export interface Scenario {
  id: string;
  title: string;
  brief: string;
  options: string[];
  /** `options` ichidagi to‘g‘ri variant indeksi */
  correct: number;
  /** Har variant uchun izoh (options bilan bir xil tartibda) */
  why: string[];
}

/** Variantlar tartibi `options` bilan bir xil. */
const WHY: Record<string, string[]> = {
  S01: [
    'IP bloklash hujumchini vaqtincha to‘xtatadi, lekin zaiflik (SQL satrlarini birlashtirish) joyida qoladi: hujum boshqa manzildan takrorlanadi.',
    'Parametrlangan so‘rovlar kod va ma’lumotni ajratadi, shuning uchun inyeksiya ishlamaydi. Batafsil xatolar oshkor qilgan ma’lumotni yopish va oshkor bo‘lgan parollarni almashtirish zarar tarqalishini to‘xtatadi.',
    'Havolani menyudan yashirish himoya emas: API manzili baribir mavjud va so‘rov to‘g‘ridan-to‘g‘ri yuborilishi mumkin.',
  ],
  S02: [
    'Xostni tarmoqdan ajratish shifrlash va C2 aloqasini to‘xtatadi, RAM/dalillar saqlanadi (qayta yoqilsa yo‘qoladi), IOC larni bloklash esa boshqa qurilmalarni himoya qiladi.',
    'Qayta yuklash RAM dagi dalillarni (masalan, kalitlarni) yo‘qotadi va ba’zi zararli dasturlarni qayta ishga tushiradi. Avval ajratish kerak.',
    'To‘lov fayllar qaytishini kafolatlamaydi, jinoyatchilarni rag‘batlantiradi va hodisa jarayonini (SOC xabari, tergov) chetlab o‘tadi.',
  ],
  S03: [
    'Faqat xatni o‘chirish yetarli emas: ruxsat allaqachon berilgan, hujumchi ilova orqali pochtaga kirishda davom etadi.',
    'Muammo OAuth ruxsatida: uni bekor qilish, tokenlarni tugatish va parolni almashtirish kirishni yopadi; pochta qoidalari (yashirin yo‘naltirish) hujumchi qoldirgan ikkilamchi kirish bo‘lishi mumkin.',
    'Ekran foni xavfsizlikka aloqasi yo‘q.',
  ],
  S04: [
    '512-bitli RSA bir necha soatda buziladi; «ichki tarmoq xavfsiz» deb o‘ylash noto‘g‘ri. Ichki tinglash va ichkaridan hujum real xavf.',
    'Zamonaviy kalit uzunligi (RSA-3072+ yoki ECDSA P-256) va OAEP/PSS padding «darslik RSA» zaifliklarini yopadi, eski sertifikatni bekor qilish eski kalit bilan imzolashni to‘xtatadi.',
    'Base64 shifrlash ham, imzo ham emas: u faqat kodlash va har kim qaytara oladi.',
  ],
  S05: [
    'Chiqishni ekranlash skriptni matn qilib qo‘yadi; HttpOnly/Secure/SameSite cookie o‘g‘irlashni qiyinlashtiradi, CSP skript ishlashini cheklaydi, o‘g‘irlangan sessiyalarni yopish zararni to‘xtatadi.',
    'Mijoz tomonidagi tekshiruvni hujumchi chetlab o‘tadi, «script» so‘zini taqiqlash esa boshqa vektorlarni (masalan, onerror) yopmaydi.',
    'HTTPS ni o‘chirish xavfni oshiradi va XSS ni to‘xtatmaydi.',
  ],
  S06: [
    'DHCP Snooping ishonchli DHCP manbalarini belgilaydi, DAI esa ARP javoblarini shu jadvalga solishtirib soxtalarini bloklaydi. Zararli portni ajratish MITM ni to‘xtatadi.',
    'Ijara muddatini uzaytirish ARP soxtalashtirishga ta’sir qilmaydi.',
    'DNS ni o‘chirish tarmoqni ishdan chiqaradi va ARP muammosini hal etmaydi.',
  ],
  S07: [
    'Yangi kommit faylni o‘chiradi, lekin Git tarixida kalit qoladi va allaqachon nusxa ko‘chirilgan bo‘lishi mumkin: kalitni xavfsiz deb bo‘lmaydi.',
    'Sizib chiqqan kalitni darhol bekor qilish asosiy chora; jurnallar kalit ishlatilganini ko‘rsatadi; tarixni tozalash keyingi oshkorlikni kamaytiradi.',
    'Repozitoriy nomini o‘zgartirish ochiq kalitni yashirmaydi.',
  ],
  S08: [
    'AES shifrlash RC4 chiptalarini buzishni qiyinlashtiradi, gMSA uzun avtomatik almashadigan parol beradi, manba xostni tekshirish hujum qayerdan kelganini aniqlaydi.',
    'NTLMv1 Kerberosdan ancha zaif; uni majburiy qilish xavfni oshiradi.',
    '8 belgili muddatsiz parollar oflayn buzishni osonlashtiradi: Kerberoasting aynan shuni ishlatadi.',
  ],
  S09: [
    'DNSSEC javoblarni imzolab, soxta javobni rezolver rad etishini ta’minlaydi; registrator blokirovkasi domen o‘g‘irlanishini qiyinlashtiradi; HSTS brauzerni HTTPS ga majburlaydi.',
    'TTL ni 1 soniyaga tushirish zaharlanishni to‘xtatmaydi, faqat so‘rovlar yukini oshiradi.',
    'Portni 8080 ga o‘tkazish DNS muammosiga aloqasiz va shifrlashni yo‘qotadi.',
  ],
  S10: [
    'Zararlangan podni to‘xtatish tarqalishni to‘xtatadi, Restricted Pod Security privileged rejimni taqiqlaydi, xost tuguni esa allaqachon ta’sirlangan bo‘lishi mumkin: tekshirish shart.',
    'CPU qo‘shish xavfsizlikka aloqasi yo‘q.',
    'Konteyner virtual mashina emas: u xost yadrosini ulashadi, privileged rejim esa xostga deyarli to‘liq kirish beradi.',
  ],
  S11: [
    'IMDSv2 tokeni oddiy SSRF so‘rovlarini to‘xtatadi, ichki diapazonlarni bloklash metadata manziliga yo‘lni yopadi, URL allowlist esa faqat ruxsat etilgan manzillarga so‘rovga ruxsat beradi.',
    'FTP ga o‘tish SSRF ni yopmaydi, boshqa protokol orqali ham ichki manzillarga murojaat mumkin.',
    'Siqish ma’lumotni himoya qilmaydi.',
  ],
  S12: [
    'Sirlarni promptda saqlamaslik, vositalar huquqlarini ajratish va RAG ga ACL qo‘yish prompt inyeksiya natijasida tokenlar sizishining oldini oladi. Model «tashqi kiritilgan buyruqni» ham ishlatishi mumkin, shuning uchun himoya tizim darajasida.',
    'Modelni muloyim so‘rash ishonchsiz: hujumchi shu ko‘rsatmani bekor qiluvchi matn yozadi.',
    'Haroratni oshirish javoblarni tasodifiy qiladi, himoya bermaydi.',
  ],
};

interface RawScenario {
  id: string;
  title: string;
  brief: string;
  options: string[];
  correct: number;
}

export const scenarios: Scenario[] = (raw as RawScenario[]).map((s) => {
  const why = WHY[s.id];
  if (!why || why.length !== s.options.length) throw new Error(`Stsenariy izohi yetishmaydi: ${s.id}`);
  return { ...s, why };
});

export const scenarioById = (id: string | undefined): Scenario | undefined => scenarios.find((s) => s.id === id);
export const scenarioProgressId = (id: string): string => `ir-${id}`;
