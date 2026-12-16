export const GAME_PHISH_ID = 'game-phish';
export const GAME_MATCH_ID = 'game-match';
export const GAME_BLITZ_ID = 'game-blitz';
export const GAME_CRACK_ID = 'game-crack';
export const GAME_PASS_ID = 'game-password';
export const GAME_VULN_ID = 'game-vuln';
export const GAME_FW_ID = 'game-firewall';
export const GAME_IDS = [GAME_PHISH_ID, GAME_MATCH_ID, GAME_BLITZ_ID, GAME_CRACK_ID, GAME_PASS_ID, GAME_VULN_ID, GAME_FW_ID] as const;

export interface PhishItem {
  id: string;
  from: string;
  subject: string;
  body: string;
  phishing: boolean;
  why: string;
}

/** Barcha xabarlar o‘quv maqsadida to‘qilgan; domenlar va nomlar haqiqiy emas. */
export const PHISH_ITEMS: readonly PhishItem[] = [
  { id: 'p1', from: 'security@bank-uz-secure.top', subject: 'Kartangiz bloklandi!', body: 'Kartangiz 30 daqiqada o‘chiriladi. Tasdiqlash uchun havolaga kiring va karta raqami hamda SMS kodni yozing.', phishing: true, why: 'Shoshirish, g‘alati domen (.top) va SMS kod so‘rash: bank hech qachon kodni so‘ramaydi.' },
  { id: 'p2', from: 'no-reply@universitet.example', subject: 'Dars jadvali yangilandi', body: 'Jadval o‘zgardi. Yangi jadvalni o‘quv portalingizdagi odatiy “Jadval” bo‘limidan ko‘ring. Hech narsa yuborish shart emas.', phishing: false, why: 'Havola yo‘q, maxfiy ma’lumot so‘ralmaydi, portalga o‘zingiz kirasiz.' },
  { id: 'p3', from: 'support@paypa1-help.example', subject: 'To‘lov to‘xtatildi', body: 'Hisobingizda shubhali amal. Hozir kirib parolingizni yangilang: paypa1-help.example/login', phishing: true, why: 'Domenda “l” o‘rniga “1” turibdi. Bunday o‘xshash domenlar soxta saytga olib boradi.' },
  { id: 'p4', from: 'Rahbar <direktor@gmail.example>', subject: 'Tezkor topshiriq', body: 'Hozir yig‘ilishdaman. 5 ta sovg‘a kartasi sotib oling va kodlarini menga yuboring. Hech kimga aytmang.', phishing: true, why: 'Rahbar nomidan shaxsiy pochta, maxfiylik talabi va sovg‘a kartasi kodlari: klassik firibgarlik.' },
  { id: 'p5', from: 'noreply@github.example', subject: 'Yangi qurilmadan kirish', body: 'Hisobingizga yangi qurilmadan kirildi. Bu siz bo‘lsangiz, hech narsa qilmang. Aks holda saytni o‘zingiz ochib, parolni almashtiring.', phishing: false, why: 'Xabar havolasiz, tinch ohangda va saytni o‘zingiz ochishni tavsiya qiladi.' },
  { id: 'p6', from: 'lottery@win-prize.example', subject: 'Siz 10 000 000 so‘m yutdingiz!', body: 'Yutuqni olish uchun pasport rasmi va karta ma’lumotlarini yuboring.', phishing: true, why: 'Qatnashmagan o‘yinda yutuq bo‘lmaydi. Hujjat va karta so‘rash shaxsiy ma’lumotni o‘g‘irlashga urinish.' },
  { id: 'p7', from: 'it@kampus.example', subject: 'Parolni hozir yuboring', body: 'IT bo‘limi. Tizimni tekshiryapmiz. Javob xatida joriy parolingizni yuboring.', phishing: true, why: 'Haqiqiy IT xodimi parolingizni hech qachon so‘ramaydi.' },
  { id: 'p8', from: 'kutubxona@universitet.example', subject: 'Kitob muddati eslatmasi', body: 'Olgan kitobingizni qaytarish muddati ertaga. Kutubxonaga kelib topshiring.', phishing: false, why: 'Oddiy eslatma: so‘rov yoki havola yo‘q.' },
  { id: 'p9', from: 'delivery@post-track.example', subject: 'Posilka kutmoqda', body: 'Manzil to‘liq emas. Bosing: bit.ly/xxxxx va 5 000 so‘m to‘lang.', phishing: true, why: 'Qisqartirilgan havola manzilni yashiradi, kutilmagan to‘lov so‘raladi.' },
  { id: 'p10', from: 'accounts@google.example', subject: 'Tasdiqlash kodi: 482913', body: 'Bu kodni hech kimga bermang. Kodni siz so‘ramagan bo‘lsangiz, xabarni e’tiborsiz qoldiring.', phishing: false, why: 'Bu odatiy bir martalik kod. Xavfli holat — kodni boshqa odamga aytib yuborish.' },
  { id: 'p11', from: 'hr@kompaniya-jobs.example', subject: 'Ish taklifi', body: 'Oyiga $3000! Ishni boshlash uchun “ro‘yxatdan o‘tish to‘lovi” 100$ ni oldindan o‘tkazing.', phishing: true, why: 'Ish beruvchi oldindan to‘lov so‘ramaydi; haddan tashqari yuqori maosh ham ogohlantiruvchi belgi.' },
  { id: 'p12', from: 'info@oqituvchi.example', subject: 'Laboratoriya ishi', body: 'Assalomu alaykum. Laboratoriya topshirig‘i fayli darslik sahifasida joylandi. Savol bo‘lsa, darsda so‘rang.', phishing: false, why: 'Tanish jo‘natuvchi, tinch ohang, ilova yoki shoshilinch talab yo‘q.' },
];

export interface VulnItem {
  id: string;
  lang: string;
  lines: readonly string[];
  /** lines ichidagi zaif qator indeksi */
  bad: number;
  kind: string;
  why: string;
  fix: string;
  /** 1 oson, 2 o‘rta, 3 qiyin */
  level: 1 | 2 | 3;
}

export const VULN_ITEMS: readonly VulnItem[] = [
  { id: 'v1', lang: 'Python', lines: ['name = request.args["name"]', 'q = f"SELECT * FROM users WHERE name = \'{name}\'"', 'rows = db.execute(q).fetchall()', 'return render(rows)'], bad: 1, kind: 'SQL in’eksiya', why: 'Foydalanuvchi matni to‘g‘ridan-to‘g‘ri SQL satriga qo‘shilgan.', fix: 'Parametrli so‘rov: db.execute("... WHERE name = ?", (name,))', level: 1 },
  { id: 'v2', lang: 'JavaScript', lines: ['const msg = new URLSearchParams(location.search).get("m");', 'const box = document.getElementById("msg");', 'box.innerHTML = msg;', 'box.hidden = false;'], bad: 2, kind: 'XSS', why: 'innerHTML begona kiritilgan HTML va skriptni ishga tushiradi.', fix: 'box.textContent = msg;', level: 1 },
  { id: 'v3', lang: 'Python', lines: ['import requests', 'API_KEY = "sk_live_51Hq...9aZ"', 'r = requests.get(URL, headers={"Authorization": API_KEY})', 'print(r.status_code)'], bad: 1, kind: 'Kod ichidagi sir', why: 'Maxfiy kalit kodda yozilgan: repozitoriyga tushsa, hamma ko‘radi.', fix: 'Kalitni muhit o‘zgaruvchisidan o‘qing: os.environ["API_KEY"]', level: 1 },
  { id: 'v4', lang: 'Python', lines: ['import hashlib', 'def save_password(db, user, pw):', '    h = hashlib.md5(pw.encode()).hexdigest()', '    db.store(user, h)'], bad: 2, kind: 'Zaif xesh', why: 'MD5 tez va eskirgan: tuzsiz parol xeshlari soniyalarda tiklanadi.', fix: 'Tuz bilan sekin xesh: scrypt, bcrypt yoki argon2.', level: 2 },
  { id: 'v5', lang: 'Python', lines: ['import os', 'host = input("Host: ")', 'os.system("ping -c 1 " + host)', 'print("Tayyor")'], bad: 2, kind: 'Buyruq in’eksiyasi', why: 'Kiritilgan matn shell buyrug‘iga qo‘shilgan: «8.8.8.8; rm -rf ~» kabi qo‘shimcha buyruq ishlaydi.', fix: 'subprocess.run(["ping", "-c", "1", host]) va host ni tekshiring.', level: 2 },
  { id: 'v6', lang: 'JavaScript', lines: ['const expr = req.body.expression;', 'const result = eval(expr);', 'res.json({ result });'], bad: 1, kind: 'Kodni bajarish', why: 'eval foydalanuvchi matnini JavaScript kodi sifatida bajaradi.', fix: 'Matematik ifodalarni maxsus xavfsiz parser bilan hisoblang.', level: 2 },
  { id: 'v7', lang: 'Python', lines: ['import requests', 'url = "https://bank.example/api/balance"', 'r = requests.get(url, verify=False)', 'print(r.json())'], bad: 2, kind: 'Sertifikat tekshirilmagan', why: 'verify=False HTTPS sertifikatini tekshirmaydi: o‘rtadagi hujumchi soxta server bilan almashtira oladi.', fix: 'verify=True (standart) qoldiring.', level: 2 },
  { id: 'v8', lang: 'Python', lines: ['import pickle', 'data = request.files["profile"].read()', 'profile = pickle.loads(data)', 'return profile.name'], bad: 2, kind: 'Xavfsiz bo‘lmagan deserializatsiya', why: 'pickle begona ma’lumotni ochganda ixtiyoriy kodni bajarishi mumkin.', fix: 'JSON kabi oddiy formatdan foydalaning: json.loads(data).', level: 3 },
  { id: 'v9', lang: 'Python', lines: ['from flask import send_file', 'def download(name):', '    path = "files/" + name', '    return send_file(path)'], bad: 2, kind: 'Yo‘l (path traversal)', why: '«../../etc/passwd» kiritilsa, papkadan tashqaridagi fayl berib yuboriladi.', fix: 'send_from_directory("files", name) va nomni tekshiring.', level: 3 },
  { id: 'v10', lang: 'Python', lines: ['import random, string', 'def reset_token():', '    chars = string.ascii_letters + string.digits', '    return "".join(random.choice(chars) for _ in range(16))'], bad: 3, kind: 'Bashorat qilinadigan tasodifiylik', why: 'random moduli kriptografik emas: tokenlarni oldindan taxmin qilish mumkin.', fix: 'secrets.choice yoki secrets.token_urlsafe(16) ishlating.', level: 3 },
];

export interface FwPacket {
  id: string;
  text: string;
  allow: boolean;
  why: string;
  level: 1 | 2 | 3;
}

/** Qoidalar: 1) TCP 80 va 443 hamma joydan ruxsat. 2) TCP 22 faqat 10.0.0.5 dan. 3) Qolgan hamma narsa taqiqlanadi (default deny). */
export const FW_RULES: readonly string[] = [
  'Ruxsat: TCP 80 va 443, istalgan manzildan, veb-serverga',
  'Ruxsat: TCP 22 (SSH) faqat admin kompyuteri 10.0.0.5 dan',
  'Qolgan hamma trafik: BLOKLASH (default deny)',
];

export const FW_PACKETS: readonly FwPacket[] = [
  { id: 'f1', text: 'TCP 443 · 203.0.113.9 (internet) → veb-server', allow: true, why: 'HTTPS 1-qoida bo‘yicha hamma uchun ochiq.', level: 1 },
  { id: 'f2', text: 'TCP 22 · 10.0.0.5 (admin) → veb-server', allow: true, why: 'SSH faqat admin manzilidan ruxsat etilgan.', level: 1 },
  { id: 'f3', text: 'TCP 22 · 198.51.100.4 (internet) → veb-server', allow: false, why: 'SSH tashqaridan ochiq emas: parol taxmin qilish hujumlari shu yerdan keladi.', level: 1 },
  { id: 'f4', text: 'TCP 23 (Telnet) · 192.0.2.77 (internet) → veb-server', allow: false, why: 'Telnet shifrsiz va qoidalarda yo‘q: default deny.', level: 1 },
  { id: 'f5', text: 'TCP 80 · 192.0.2.1 (internet) → veb-server', allow: true, why: 'HTTP 1-qoida bo‘yicha ruxsat etilgan.', level: 1 },
  { id: 'f6', text: 'TCP 3389 (RDP) · 203.0.113.80 (internet) → veb-server', allow: false, why: 'RDP internetga ochiq bo‘lmasligi kerak: ko‘p hujum shu orqali bo‘ladi.', level: 1 },
  { id: 'f7', text: 'TCP 3306 (MySQL) · 203.0.113.50 (internet) → veb-server', allow: false, why: 'Ma’lumotlar bazasi hech qachon internetga ochilmaydi.', level: 2 },
  { id: 'f8', text: 'TCP 22 · 10.0.0.50 (ichki, admin emas) → veb-server', allow: false, why: 'Ichki tarmoq bo‘lsa ham, SSH faqat 10.0.0.5 dan. Ichki ≠ ishonchli.', level: 2 },
  { id: 'f9', text: 'TCP 443 · 10.0.0.77 (ichki) → veb-server', allow: true, why: 'HTTPS hamma uchun, ichki manzil ham kiradi.', level: 2 },
  { id: 'f10', text: 'ICMP ping · 203.0.113.9 (internet) → veb-server', allow: false, why: 'ICMP qoidalarda yo‘q, default deny uni to‘sadi.', level: 2 },
  { id: 'f11', text: 'TCP 8080 · 192.0.2.150 (internet) → veb-server', allow: false, why: 'Faqat 80 va 443 ruxsat: 8080 ro‘yxatda yo‘q.', level: 2 },
  { id: 'f12', text: 'TCP 443 · 10.0.0.5 (admin) → veb-server', allow: true, why: 'Admin ham oddiy foydalanuvchi sifatida HTTPS ga kira oladi.', level: 3 },
  { id: 'f13', text: 'UDP 53 (DNS) · 203.0.113.200 (internet) → veb-server', allow: false, why: 'Veb-server DNS xizmati emas: qoidada yo‘q, bloklanadi.', level: 3 },
  { id: 'f14', text: 'TCP 22 · 10.0.0.5 → boshqa server 10.0.0.9', allow: false, why: 'Qoida faqat veb-serverga SSH ni ruxsat beradi. Boshqa nishon default deny.', level: 3 },
];
