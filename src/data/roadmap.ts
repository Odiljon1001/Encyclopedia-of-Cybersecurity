/** «Noldan boshlash» sahifasi mazmuni. Ichki havolalar roadmap testida tekshiriladi. */

export interface SiteLink {
  readonly label: string;
  readonly to: string;
}

export interface ExternalResource {
  readonly name: string;
  readonly url: string;
  readonly use: string;
  readonly level: 'Boshlang‘ich' | 'O‘rta';
}

export interface Career {
  readonly id: string;
  readonly title: string;
  readonly side: 'Himoya (Blue)' | 'Hujum (Red)' | 'Boshqaruv';
  readonly does: string;
  readonly needs: readonly string[];
  readonly tools: readonly string[];
  readonly coding: string;
  readonly here: readonly SiteLink[];
}

export interface Stage {
  readonly n: number;
  readonly title: string;
  readonly why: string;
  readonly learn: readonly string[];
  readonly here: readonly SiteLink[];
}

export interface ToolRow {
  readonly name: string;
  readonly what: string;
  readonly stage: string;
  readonly topicId?: string;
}

export interface Week {
  readonly weeks: string;
  readonly goal: string;
  readonly tasks: readonly string[];
  readonly here: readonly SiteLink[];
}

export const INTRO = {
  what: 'Kiberxavfsizlik — kompyuterlar, tarmoqlar, ilovalar va ma’lumotlarni ruxsatsiz kirish, o‘g‘irlash, buzish va ishdan chiqarishdan himoya qilish. U uch narsani saqlaydi: maxfiylik (sirni faqat egasi o‘qiydi), yaxlitlik (ma’lumot o‘zgartirilmagan) va mavjudlik (xizmat kerak paytda ishlaydi).',
  analogy: 'Uyni o‘ylang: qulf — himoya, kameralar — kuzatuv, o‘g‘ri kirsa nima qilish rejasi — hodisaga javob. Kiberxavfsizlik ham shu uch qatlam: oldini olish, aniqlash, javob berish.',
  attack: [
    { step: 'Razvedka', text: 'Hujumchi nishon haqida ochiq ma’lumot yig‘adi: xodimlar, saytlar, ochiq portlar.' },
    { step: 'Kirish', text: 'Zaiflik yoki aldov orqali ichkariga kiradi: fishing, kuchsiz parol, yangilanmagan dastur.' },
    { step: 'Mustahkamlanish', text: 'Ichkarida qolish va huquqlarni oshirishga harakat qiladi, boshqa kompyuterlarga o‘tadi.' },
    { step: 'Maqsad', text: 'Ma’lumotni o‘g‘irlaydi, fayllarni shifrlab tovon so‘raydi (ransomware) yoki xizmatni to‘xtatadi.' },
  ],
  defense: [
    { step: 'Oldini olish', text: 'Yangilanishlar, kuchli parol va ikki bosqichli kirish (MFA), firewall, huquqlarni cheklash.' },
    { step: 'Aniqlash', text: 'Jurnallar (log), SIEM, EDR va IDS g‘ayrioddiy harakatni payqaydi.' },
    { step: 'Javob', text: 'Hodisani cheklash, sababni topish, zararni bartaraf etish.' },
    { step: 'Tiklanish', text: 'Zaxira nusxadan tiklash va xatodan saboq olish.' },
  ],
  teams: 'Red team ruxsat bilan tizimni buzib ko‘radi, Blue team himoya qiladi va kuzatadi, Purple team ikkalasini bog‘lab, himoyani yaxshilaydi.',
} as const;

export const CAREERS: readonly Career[] = [
  {
    id: 'soc',
    title: 'SOC tahlilchisi',
    side: 'Himoya (Blue)',
    does: 'Kechayu kunduz monitoring: ogohlantirishlarni ko‘radi, haqiqiy hujumni yolg‘on signaldan ajratadi, hodisani tekshiradi va hisobot yozadi.',
    needs: ['Tarmoq asoslari (TCP/IP, DNS, HTTP)', 'Windows va Linux jurnallarini o‘qish', 'Hujum bosqichlari va MITRE ATT&CK', 'Diqqat va aniq yozma hisobot'],
    tools: ['SIEM (Wazuh, Splunk)', 'EDR', 'Wireshark', 'Sigma/YARA qoidalari'],
    coding: 'Kam: asosan Bash/Python bilan jurnallarni qayta ishlash.',
    here: [{ label: 'SOC tahlilchisi yo‘li', to: '/yollar/soc' }, { label: 'Hodisalar (terminal bilan)', to: '/hodisa' }],
  },
  {
    id: 'pentest',
    title: 'Penetratsion tester',
    side: 'Hujum (Red)',
    does: 'Tashkilot ruxsati bilan tizimni buzib ko‘radi, zaifliklarni topadi va ularni tuzatish bo‘yicha hisobot yozadi.',
    needs: ['Linux va terminal', 'Tarmoq va veb ishlash tamoyillari', 'Zaifliklar (OWASP Top 10)', 'Skript yozish (Python, Bash)', 'Qonun va axloq'],
    tools: ['Nmap', 'Burp Suite', 'Metasploit', 'Kali Linux (virtual mashinada)'],
    coding: 'O‘rta: skript va kodni o‘qiy olish kerak.',
    here: [{ label: 'Veb-ilova xavfsizligi yo‘li', to: '/yollar/appsec' }, { label: 'CTF arena', to: '/ctf' }],
  },
  {
    id: 'appsec',
    title: 'Ilova xavfsizligi (AppSec) muhandisi',
    side: 'Himoya (Blue)',
    does: 'Dasturchilar bilan birga kodni va API ni xavfsiz qiladi: kod tekshiruvi, zaifliklarni avtomatik qidirish, xavfsiz arxitektura.',
    needs: ['Kamida bitta tilda dasturlash', 'Veb va API tuzilishi', 'OWASP Top 10, SQL injection, XSS', 'Autentifikatsiya (OAuth, JWT)'],
    tools: ['OWASP ZAP', 'Burp Suite', 'statik tahlil vositalari', 'Git'],
    coding: 'Yuqori: dasturlash — asosiy ko‘nikma.',
    here: [{ label: 'Veb-ilova xavfsizligi yo‘li', to: '/yollar/appsec' }, { label: 'OWASP Top 10', to: '/mavzu/std-owasp' }],
  },
  {
    id: 'network',
    title: 'Tarmoq va bulut xavfsizligi muhandisi',
    side: 'Himoya (Blue)',
    does: 'Firewall, VPN, tarmoqni bo‘laklash (segmentatsiya) va kirish qoidalarini loyihalaydi va qo‘llab-quvvatlaydi.',
    needs: ['Tarmoq chuqur: marshrutlash, NAT, VLAN', 'Firewall va ACL qoidalari', 'TLS, VPN, IPsec', 'Bulut asoslari (IAM, tarmoq qoidalari)'],
    tools: ['Firewall (pfSense, vendor qurilmalar)', 'Wireshark', 'VPN (WireGuard, IPsec)'],
    coding: 'Past–o‘rta: avtomatlashtirish uchun skript.',
    here: [{ label: 'Tarmoq muhandisi yo‘li', to: '/yollar/network' }, { label: 'OSI va TCP/IP', to: '/osi' }],
  },
  {
    id: 'dfir',
    title: 'Forensika va hodisaga javob (DFIR)',
    side: 'Himoya (Blue)',
    does: 'Hujumdan keyin dalillarni buzmasdan yig‘adi: disk va xotirani tahlil qiladi, hujum qanday bo‘lganini aniqlaydi.',
    needs: ['Operatsion tizimlar ichki tuzilishi', 'Fayl tizimi, xotira, jurnallar', 'Dalillar zanjiri (chain of custody)', 'Sabr va aniqlik'],
    tools: ['Autopsy', 'Volatility', 'FTK Imager', 'Wireshark'],
    coding: 'O‘rta: skript va avtomatlashtirish.',
    here: [{ label: 'Hodisaga javob', to: '/mavzu/fund-ir' }, { label: 'Hodisa stsenariylari', to: '/hodisa' }],
  },
  {
    id: 'grc',
    title: 'GRC / audit mutaxassisi',
    side: 'Boshqaruv',
    does: 'Xavflarni baholaydi, siyosatlar yozadi, tashkilotning ISO 27001 yoki NIST kabi standartlarga muvofiqligini tekshiradi.',
    needs: ['Risk va standartlar (ISO 27001, NIST CSF)', 'Yozma va og‘zaki muloqot', 'Texnik asoslarni tushunish', 'Qonunchilik'],
    tools: ['Risk reyestri', 'Audit cheklistlari'],
    coding: 'Deyarli kerak emas.',
    here: [{ label: 'ISO/IEC 27001', to: '/mavzu/iso-iec-27001-2022' }, { label: 'NIST CSF 2.0', to: '/mavzu/nist-csf-2-0' }],
  },
  {
    id: 'crypto',
    title: 'Kriptografiya muhandisi',
    side: 'Himoya (Blue)',
    does: 'Shifrlash, imzo va kalitlarni boshqarishni to‘g‘ri qo‘llaydi; tayyor kutubxonalarni xatosiz ishlatishni ta’minlaydi.',
    needs: ['Matematika asoslari (modul arifmetikasi, ehtimollik)', 'Simmetrik va ochiq kalitli shifrlar', 'Xesh, imzo, PKI, TLS', 'O‘z shifrini o‘ylab topmaslik qoidasi'],
    tools: ['OpenSSL', 'CyberChef', 'kriptografik kutubxonalar'],
    coding: 'O‘rta–yuqori.',
    here: [{ label: 'Kriptograf yo‘li', to: '/yollar/crypto' }, { label: 'Kripto laboratoriya', to: '/kripto' }],
  },
];

export const STAGES: readonly Stage[] = [
  {
    n: 0,
    title: 'Kompyuter asoslari va Linux terminali',
    why: 'Kiberxavfsizlikning ko‘p ishi terminalda bo‘ladi. Fayl, jarayon, foydalanuvchi huquqi tushunchalarisiz keyingi bosqichlar qiyin.',
    learn: ['Fayl tizimi va huquqlar', 'Terminal buyruqlari: ls, cd, cat, grep', 'Virtual mashina o‘rnatish (VirtualBox)', 'Ingliz tilida texnik matn o‘qish'],
    here: [{ label: 'Terminal bilan hodisa mashqi', to: '/hodisa/S01' }, { label: 'CTF: fayllar bilan ishlash', to: '/ctf/auth-bruteforce' }],
  },
  {
    n: 1,
    title: 'Tarmoq asoslari',
    why: 'Hujum ham, himoya ham tarmoq orqali bo‘ladi. IP, port, DNS, HTTP ni bilmasdan jurnalni o‘qib bo‘lmaydi.',
    learn: ['IP-manzil, TCP va UDP', 'Portlar va ular nimaga javob berishi', 'DNS va HTTP/HTTPS', 'Paketni Wireshark da ko‘rish'],
    here: [{ label: 'OSI va TCP/IP', to: '/osi' }, { label: 'Portlar ro‘yxati', to: '/osi?tab=portlar' }, { label: 'TCP/IP, IP va portlar', to: '/mavzu/fund-net' }],
  },
  {
    n: 2,
    title: 'Xavfsizlik asoslari',
    why: 'Umumiy til: tahdid, zaiflik, xavf, himoya qatlamlari. Shundan keyin ixtiyoriy yo‘nalish tushunarli bo‘ladi.',
    learn: ['CIA triadasi, autentifikatsiya va avtorizatsiya', 'Tahdid modellari (STRIDE) va hujum zanjiri', 'Parol, MFA, ijtimoiy muhandislik', 'Kriptografiya: shifrlash, xesh, imzo'],
    here: [{ label: 'CIA triadasi', to: '/mavzu/fund-cia' }, { label: 'Hujum zanjiri', to: '/mavzu/fund-killchain' }, { label: 'Boshlang‘ich yo‘l', to: '/boshlash' }],
  },
  {
    n: 3,
    title: 'Dasturlash: Python va Bash',
    why: 'Qo‘l bilan qilinadigan ishni skript avtomatlashtiradi. Mutaxassis bo‘lish uchun shart emas, lekin ishni juda osonlashtiradi.',
    learn: ['Python: o‘zgaruvchi, sikl, funksiya, fayl bilan ishlash', 'Bash: konveyer va oddiy skriptlar', 'Jurnalni skript bilan tahlil qilish'],
    here: [{ label: 'Kod namunalari', to: '/kod' }],
  },
  {
    n: 4,
    title: 'Amaliyot: CTF va laboratoriyalar',
    why: 'Faqat o‘qish yetmaydi: haqiqiy ko‘nikma masalalarni yechishdan keladi. CTF — xavfsiz va qonuniy mashq usuli.',
    learn: ['Oson CTF vazifalari (kripto, forensika, veb)', 'O‘z laboratoriyangizni qurish', 'Yechimlarni yozib borish (write-up)'],
    here: [{ label: 'CTF arena', to: '/ctf' }, { label: 'Amaliy mashqlar', to: '/amaliyot' }, { label: 'Hodisalar', to: '/hodisa' }],
  },
  {
    n: 5,
    title: 'Yo‘nalish tanlash va chuqurlashish',
    why: 'Hammasini bir vaqtda bilib bo‘lmaydi. Qaysi ish ko‘proq yoqqanini sinab ko‘ring va bitta yo‘nalishda chuqurlashing.',
    learn: ['Yuqoridagi kasblardan 1–2 tasini tanlash', 'Tegishli yo‘l (trek) ni oxirigacha o‘tish', 'Boshlang‘ich sertifikat haqida o‘ylash'],
    here: [{ label: 'O‘quv yo‘llari', to: '/yollar' }, { label: 'Testlar', to: '/test' }],
  },
];

export const TOOLS: readonly ToolRow[] = [
  { name: 'Linux terminal (VirtualBox yoki WSL)', what: 'Barcha keyingi vositalar uchun asosiy ish muhiti.', stage: '0' },
  { name: 'Wireshark', what: 'Tarmoq paketlarini ushlab, ichini o‘qiydi.', stage: '1', topicId: 'tl-wireshark' },
  { name: 'Nmap', what: 'Tarmoqdagi qurilmalar va ochiq portlarni topadi.', stage: '1', topicId: 'tl-nmap' },
  { name: 'CyberChef', what: 'Kodlash va shifrlashni brauzerda sinash (Base64, XOR, xesh).', stage: '2' },
  { name: 'Parol menejeri va MFA', what: 'O‘z hisoblaringizni himoyalash: har sayt uchun alohida parol.', stage: '2', topicId: 'tl-pm' },
  { name: 'Burp Suite (Community)', what: 'Brauzer va sayt orasidagi so‘rovlarni ko‘rib o‘zgartiradi.', stage: '4', topicId: 'tl-burp' },
  { name: 'Kali Linux (faqat virtual mashinada)', what: 'Xavfsizlik vositalari tayyor o‘rnatilgan tizim.', stage: '4', topicId: 'tl-kali' },
  { name: 'Wazuh yoki boshqa SIEM', what: 'Jurnallarni yig‘ib, ogohlantirish beradi (himoya tomoni).', stage: '5', topicId: 'tl-wazuh' },
  { name: 'Autopsy / Volatility', what: 'Disk va xotira tahlili (forensika).', stage: '5', topicId: 'tl-autopsy' },
];

export const RESOURCES: readonly ExternalResource[] = [
  { name: 'OverTheWire (Bandit)', url: 'https://overthewire.org/wargames/bandit/', use: 'Linux terminalini o‘yin shaklida o‘rganish.', level: 'Boshlang‘ich' },
  { name: 'TryHackMe', url: 'https://tryhackme.com', use: 'Boshlovchilar uchun yo‘naltirilgan interaktiv darslar va laboratoriyalar (bepul va pullik qismlari bor).', level: 'Boshlang‘ich' },
  { name: 'picoCTF', url: 'https://picoctf.org', use: 'Talabalar uchun mo‘ljallangan bepul CTF vazifalari.', level: 'Boshlang‘ich' },
  { name: 'PortSwigger Web Security Academy', url: 'https://portswigger.net/web-security', use: 'Veb zaifliklar (SQL injection, XSS va b.) bo‘yicha bepul darslar va laboratoriyalar.', level: 'O‘rta' },
  { name: 'Hack The Box Academy', url: 'https://academy.hackthebox.com', use: 'Mavzu bo‘yicha modullar; bir qismi bepul.', level: 'O‘rta' },
  { name: 'Cisco Networking Academy', url: 'https://www.netacad.com', use: 'Tarmoq va kiberxavfsizlik asoslari kurslari.', level: 'Boshlang‘ich' },
  { name: 'Professor Messer', url: 'https://www.professormesser.com', use: 'CompTIA Security+ imtihoni mavzulari bo‘yicha bepul video darslar (ingliz tilida).', level: 'Boshlang‘ich' },
  { name: 'OWASP', url: 'https://owasp.org', use: 'Veb va API xavfsizligi bo‘yicha qo‘llanmalar va Top 10 ro‘yxatlari.', level: 'O‘rta' },
  { name: 'MITRE ATT&CK', url: 'https://attack.mitre.org', use: 'Hujumchi taktika va texnikalarining ochiq katalogi.', level: 'O‘rta' },
];

export const CERTS: readonly { name: string; note: string }[] = [
  { name: 'CompTIA Security+', note: 'Keng tanilgan kirish darajasidagi sertifikat: umumiy asoslar.' },
  { name: 'ISC2 CC (Certified in Cybersecurity)', note: 'Boshlovchilar uchun kirish sertifikati.' },
  { name: 'eJPT (INE)', note: 'Amaliy boshlang‘ich penetratsion test sertifikati.' },
  { name: 'OSCP (OffSec)', note: 'Qiyin, to‘liq amaliy imtihon: tajribadan keyin.' },
  { name: 'CISSP (ISC2)', note: 'Boshqaruv darajasi; ish tajribasi talab qilinadi.' },
];

export const ETHICS: readonly string[] = [
  'Faqat o‘zingizga tegishli yoki aniq yozma ruxsat berilgan tizimlarda mashq qiling.',
  'Begona sayt, tarmoq yoki Wi‑Fi ni «qiziqish uchun» skanerlash yoki buzish jinoyat bo‘lishi mumkin: niyatingiz yaxshi bo‘lsa ham.',
  'Mashq uchun o‘z virtual laboratoriyangiz, CTF platformalari va maxsus zaif tizimlar (TryHackMe, Hack The Box, PortSwigger) bor.',
  'Bug bounty dasturlarida faqat dastur qoidalarida ruxsat etilgan nishon va usullardan foydalaning.',
  'Topgan zaiflik yoki begona ma’lumotni tarqatmang: mas’uliyat bilan xabar bering.',
];

export const PLAN: readonly Week[] = [
  { weeks: '1–2-hafta', goal: 'Terminal va kompyuter asoslari', tasks: ['VirtualBox da Linux o‘rnating', 'Terminal buyruqlarini mashq qiling (OverTheWire Bandit 0–10)', 'Sayt ichidagi terminalli hodisani yeching'], here: [{ label: 'Hodisa S01', to: '/hodisa/S01' }] },
  { weeks: '3–4-hafta', goal: 'Tarmoq asoslari', tasks: ['IP, TCP/UDP, DNS, HTTP ni o‘rganing', 'Portlar jadvalini ko‘rib chiqing', 'Wireshark da o‘z trafikingizni kuzating'], here: [{ label: 'OSI va TCP/IP', to: '/osi' }, { label: 'Portlar', to: '/osi?tab=portlar' }] },
  { weeks: '5–6-hafta', goal: 'Xavfsizlik va kriptografiya asoslari', tasks: ['CIA, STRIDE, hujum zanjiri', 'Kripto laboratoriyada Sezar, XOR, xeshni sinang', 'Hisoblaringizda MFA va parol menejerini yoqing'], here: [{ label: 'Boshlang‘ich yo‘l', to: '/boshlash' }, { label: 'Kripto laboratoriya', to: '/kripto' }] },
  { weeks: '7–8-hafta', goal: 'Veb xavfsizligi', tasks: ['OWASP Top 10 ni o‘qing', 'PortSwigger Academy da SQL injection darslarini o‘ting', 'Burp Suite ni o‘z virtual mashinangizda sinang'], here: [{ label: 'OWASP Top 10', to: '/mavzu/std-owasp' }, { label: 'Veb-ilova yo‘li', to: '/yollar/appsec' }] },
  { weeks: '9–10-hafta', goal: 'Amaliyot', tasks: ['CTF arenada 5 ta vazifani yeching', 'Har bir yechimni qisqa yozib qo‘ying (write-up)', 'Hodisa stsenariylarini o‘ynang'], here: [{ label: 'CTF arena', to: '/ctf' }, { label: 'Hodisalar', to: '/hodisa' }] },
  { weeks: '11–12-hafta', goal: 'Yo‘nalish tanlash', tasks: ['Yuqoridagi kasblardan o‘zingizga yoqqanini tanlang', 'Tegishli yo‘lni oxirigacha o‘ting', 'GitHub da write-up va kichik skriptlaringizni joylang'], here: [{ label: 'O‘quv yo‘llari', to: '/yollar' }] },
];

export const HONEST_NOTE =
  'Bu sayt asoslarni va yo‘nalishni tushuntiradi, lekin sizni bir o‘zi mutaxassis qilmaydi. Haqiqiy tayyorgarlik ko‘p amaliyot, ingliz tilini bilish va bir necha oylik izchil mashq talab qiladi. Maqsad: nima borligini bilish, qaysi tomonga yurishni tanlash va birinchi qadamlarni to‘g‘ri qo‘yish.';
