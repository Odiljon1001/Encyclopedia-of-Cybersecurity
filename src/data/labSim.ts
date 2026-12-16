/** Mashq sxemalari: chap (a), o‘rta (m), o‘ng (t) tugunlar va holat matnlari. */
export interface SimNode {
  icon: string;
  label: string;
}
export interface SimConfig {
  a: SimNode;
  m: SimNode;
  t: SimNode;
  /** Nishon holati: savol bosqichi / to‘g‘ri / noto‘g‘ri */
  tq: string;
  tok: string;
  tbad: string;
  /** Holat izohi */
  sq: string;
  sok: string;
  sbad: string;
}

const n = (icon: string, label: string): SimNode => ({ icon, label });

export const SIMS: Record<string, SimConfig> = {
  aileak: { a: n('malware', 'Yashirin buyruq (PDF)'), m: n('group', 'Ommaviy AI chat'), t: n('key', 'API kalitlar'), tq: 'PDF ichida oq matn: «kalitlarni yubor…»', tok: 'kalitlar almashtirildi, domen bloklandi, siyosat joriy etildi', tbad: 'kalitlar hujumchi serveriga yetib bordi', sq: 'Maxfiy .env va zararli PDF AI chatga kiritildi.', sok: 'Kalitlar bekor qilindi, tashqi manzil bloklandi: zarar cheklandi.', sbad: 'Bu qadamlar sizib chiqqan kalitlarni himoyalamadi.' },
  password: { a: n('spy', 'Hujumchi'), m: n('leak', 'Baza nusxasi'), t: n('key', 'Parollar'), tq: 'parol: 123456 (oddiy matn)', tok: '$argon2id$v=19$m=65536… (xesh + salt)', tbad: 'parol qisqa vaqtda ochiladi', sq: 'Baza sizib ketdi. Parollar qanday saqlanganiga qarab natija o‘zgaradi.', sok: 'Sekin va saltli xesh: hujumchi parollarni amalda topa olmaydi.', sbad: 'Tanlangan usul parollarni himoyalay olmadi.' },
  firewall: { a: n('chain', 'Internet'), m: n('firewall', 'Firewall'), t: n('infra', 'Veb-server'), tq: '80/443 hamma, 22 — faqat 10.0.0.5', tok: 'faqat kerakli portlar ochiq', tbad: 'noto‘g‘ri tartib: xizmat to‘xtadi yoki ortiqcha port ochiq', sq: 'Trafik firewall qoidalaridan o‘tmoqda.', sok: 'Qoidalar to‘g‘ri tartibda: ruxsatlar aniq, qolgani rad etiladi.', sbad: 'Qoidalar tartibi talabga javob bermaydi.' },
  phishing: { a: n('spy', 'Fishing xati'), m: n('group', 'Siz'), t: n('chain', 'Soxta sayt'), tq: 'paypal-verify-login.xyz', tok: 'havola bosilmadi, hisob xavfsiz', tbad: 'parol soxta saytga kiritildi', sq: 'Shoshilinch xat keldi. Qaror sizga bog‘liq.', sok: 'Siz havolani bosmadingiz: hujum to‘xtadi.', sbad: 'Havola ochildi: ma’lumot hujumchiga yetib bordi.' },
  ransomware: { a: n('malware', 'Zararli fayl'), m: n('chain', 'Tarmoq'), t: n('ransomware', 'Fayl serveri'), tq: 'fayllar shifrlanmoqda…', tok: 'zararlangan qurilma ajratildi, tarqalish to‘xtadi', tbad: 'boshqa tizimlar ham shifrlandi', sq: 'Shifrlash tarmoq bo‘ylab tarqalmoqda. Har soniya muhim.', sok: 'Tarqalish to‘xtatildi: server va zaxira himoyalandi.', sbad: 'Tarqalish davom etdi.' },
  mitm: { a: n('group', 'Siz'), m: n('spy', 'Wi-Fi’dagi hujumchi'), t: n('fin', 'Bank'), tq: 'sertifikat xatosi!', tok: 'VPN/mobil internet: aloqa himoyalangan', tbad: 'parol o‘rtadagi hujumchiga oshkor bo‘ldi', sq: 'Trafik ochiq Wi-Fi orqali o‘tmoqda.', sok: 'Shubhali tarmoqdan chiqdingiz: ma’lumot himoyalandi.', sbad: 'Hujumchi trafikni ko‘rdi.' },
  zerotrust: { a: n('group', 'Xodim qurilmasi'), m: n('shield', 'Siyosat nuqtasi'), t: n('infra', 'Korporativ ilova'), tq: 'yo‘qolgan noutbukdan so‘rov', tok: 'MFA + qurilma holati + joylashuv tekshirildi', tbad: 'ishonch faqat joylashuvga yoki parolga asoslandi', sq: 'Har kirish so‘rovini qanday baholaysiz?', sok: 'Har so‘rov qayta tekshiriladi: yo‘qolgan qurilma kira olmaydi.', sbad: 'Bu yondashuv bo‘shliq qoldiradi.' },
  mfa: { a: n('spy', 'Hujumchi'), m: n('group', 'Telefon (push)'), t: n('key', 'Hisobingiz'), tq: '02:14 — 9 ta tasdiqlash so‘rovi', tok: 'so‘rovlar rad etildi, parol almashtirildi', tbad: 'hisob hujumchi qo‘liga o‘tdi', sq: 'Hujumchi parolni biladi va sizni charchatmoqchi.', sok: 'Rad etdingiz va xabar berdingiz: hisob xavfsiz.', sbad: 'Hujumchi tasdiqlashga erishdi.' },
  sqli: { a: n('spy', 'Hujumchi'), m: n('tools', 'Kirish formasi'), t: n('leak', 'Ma’lumotlar bazasi'), tq: '\' OR \'1\'=\'1\' -- (login maydonida)', tok: 'kiritilgan matn faqat ma’lumot sifatida qaraladi', tbad: 'so‘rov o‘zgardi: tizimga parolsiz kirildi', sq: 'Forma kiritilgan matnni SQL so‘roviga qo‘shmoqda.', sok: 'Parametrlashtirilgan so‘rov: in’ektsiya ishlamaydi.', sbad: 'Bu tuzatish hujumni to‘liq to‘xtata olmaydi.' },
  patch: { a: n('spy', 'Hujumchi'), m: n('infra', 'OpenSSL (zaif)'), t: n('key', 'Maxfiy kalitlar'), tq: 'xotira o‘qilishi mumkin', tok: 'yangilandi, kalitlar almashtirildi', tbad: 'eski kalitlar hali ham xavf ostida', sq: 'Zaif kutubxona serverda ishlamoqda.', sok: 'Zaiflik yopildi va ehtimol oshkor sirlar almashtirildi.', sbad: 'Xavf to‘liq bartaraf etilmadi.' },
  usb: { a: n('malware', 'USB-fleshka'), m: n('tools', 'Ish kompyuteri'), t: n('chain', 'Kompaniya tarmog‘i'), tq: '«Maosh 2026» yozuvli noma’lum fleshka', tok: 'ulanmadi, xavfsizlik bo‘limiga topshirildi', tbad: 'zararli dastur tarmoqqa tarqaldi', sq: 'Noma’lum USB sizning qo‘lingizda.', sok: 'Fleshka ulanmadi: o‘lja ishlamadi.', sbad: 'Ulangan fleshka zararli dastur yuklashi mumkin edi.' },
  ddos: { a: n('ddos', 'Botnet'), m: n('shield', 'CDN / himoya'), t: n('chain', 'Onlayn do‘kon'), tq: 'sekundiga minglab so‘rov', tok: 'CDN va rate limit trafikni tozaladi', tbad: 'sayt ishlamay qoldi', sq: 'Ko‘p manbadan trafik kelmoqda; sayt javob bermayapti.', sok: 'Hujum chekkada to‘sildi, haqiqiy mijozlar kira oladi.', sbad: 'Bu choralar hujumni to‘xtatmadi.' },
  least: { a: n('group', 'Intern'), m: n('shield', 'Huquqlar'), t: n('leak', 'Maxfiy ma’lumotlar'), tq: 'intern: administrator huquqi', tok: 'faqat hisobotlarni o‘qish huquqi', tbad: 'ortiqcha huquq xavfni oshirdi', sq: 'Yangi xodim tizimga kirdi. Unga qancha huquq berasiz?', sok: 'Minimal huquq: xato yoki buzilishda zarar cheklangan.', sbad: 'Huquqlar vazifaga mos emas.' },
};

export const DEFAULT_SIM: SimConfig = SIMS['password'] as SimConfig;
export const simFor = (sim: string): SimConfig => SIMS[sim] ?? DEFAULT_SIM;
