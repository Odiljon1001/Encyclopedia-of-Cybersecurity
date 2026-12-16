import type { CodeSample } from './codeLibrary';

export interface CodeNote {
  /** Nima uchun kerak */
  why: string;
  /** Noto‘g‘ri ishlatilsa qanday oqibat bo‘ladi */
  warn: string;
}

/** Dastlabki 6 namuna uchun tushuntirishlar */
export const CODE_NOTES: Record<string, CodeNote> = {
  'CODE-01': { why: 'RSA qanday ishlashini bosqichma-bosqich tushunish: kalit yaratish, shifrlash, imzo.', warn: 'Kichik sonlar (61, 53) faqat o‘quv uchun: bunday kalit soniyada buziladi. Haqiqiy tizimda o‘zingiz RSA yozmang, tekshirilgan kutubxonadan foydalaning.' },
  'CODE-02': { why: 'Elliptik egri chiziq kriptografiyasining asosi, nuqta amallarini ko‘rish.', warn: 'O‘quv parametrlari xavfsiz emas. Haqiqiy tizimda standart egri chiziqlar (masalan P-256, Curve25519) va tayyor kutubxona ishlating.' },
  'CODE-03': { why: 'Fayl o‘zgarmaganini (yaxlitlik) va xabar haqiqiyligini (HMAC) tekshirish.', warn: 'Oddiy xesh bilan solishtirish faqat tasodifiy buzilishni topadi. Hujumchi xeshni ham almashtirishi mumkin, shuning uchun maxfiy kalitli HMAC kerak.' },
  'CODE-04': { why: 'Transpozitsiya shifrining g‘oyasi: harflar o‘rni almashadi.', warn: 'Bu shifr zamonaviy hujumlarga bardosh bermaydi. Haqiqiy maxfiylik uchun foydalanmang.' },
  'CODE-05': { why: 'Linux serverni birinchi sozlashda ochiq portlarni kamaytirish.', warn: 'Noto‘g‘ri qoida SSH ulanishini uzadi va serverga kira olmay qolasiz. Avval konsol yoki zaxira kirish yo‘lini tayyorlang, qoidalarni sinov serverda tekshiring.' },
  'CODE-06': { why: 'Active Directory’da keraksiz imtiyozli va eski hisoblarni topish (audit).', warn: 'Faqat o‘qish uchun. Topilgan hisoblarni o‘chirishdan oldin egasini aniqlang: xizmat hisobini o‘chirish ishlab turgan tizimni to‘xtatishi mumkin. Skriptni faqat ruxsat berilgan muhitda ishga tushiring.' },
};

export const EXTRA_CODE: readonly (CodeSample & CodeNote)[] = [
  {
    id: 'CODE-07',
    lang: 'Python',
    title: 'Parolni xavfsiz saqlash (scrypt + tuz)',
    desc: 'Parolni ochiq yoki oddiy xesh ko‘rinishida emas, tuz va sekin xesh bilan saqlash hamda tekshirish.',
    why: 'Baza o‘g‘irlansa ham, foydalanuvchilar parollari darhol ochilib ketmasligi uchun.',
    warn: 'Parolni ochiq matn, MD5 yoki SHA-1 bilan saqlash: baza sizib chiqsa, millionlab parol bir necha daqiqada tiklanadi va foydalanuvchilar boshqa saytlardagi hisoblari ham xavf ostida qoladi.',
    code: `import hashlib, hmac, os

def hash_password(password: str) -> str:
    salt = os.urandom(16)                       # har foydalanuvchiga yangi tuz
    digest = hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1)
    return salt.hex() + ":" + digest.hex()

def verify_password(password: str, stored: str) -> bool:
    salt_hex, digest_hex = stored.split(":")
    digest = hashlib.scrypt(password.encode(), salt=bytes.fromhex(salt_hex), n=2**14, r=8, p=1)
    return hmac.compare_digest(digest, bytes.fromhex(digest_hex))   # vaqt bo'yicha sizdirmaydi

stored = hash_password("Kuchli-Parol-2026!")
print(verify_password("Kuchli-Parol-2026!", stored))   # True
print(verify_password("noto'g'ri", stored))            # False`,
  },
  {
    id: 'CODE-08',
    lang: 'Python',
    title: 'AES-GCM bilan matnni shifrlash',
    desc: '"cryptography" kutubxonasi yordamida haqiqiy zamonaviy shifrlash va yaxlitlikni tekshirish.',
    why: 'Maxfiy ma’lumotni (fayl, xabar) kalit bilan himoyalash va o‘zgartirilganini aniqlash.',
    warn: 'Bir xil kalit bilan bir xil nonce ni qayta ishlatish AES-GCM xavfsizligini butunlay yo‘qotadi. Kalitni kod ichida yoki GitHub’da saqlash esa shifrlashni foydasiz qiladi.',
    code: `# pip install cryptography
import os
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

key = AESGCM.generate_key(bit_length=256)    # kalitni maxfiy joyda saqlang
aes = AESGCM(key)

nonce = os.urandom(12)                        # HAR shifrlashda yangi bo'lsin
ct = aes.encrypt(nonce, "Maxfiy xabar".encode(), b"header")
print(ct.hex())

print(aes.decrypt(nonce, ct, b"header").decode())   # Maxfiy xabar

# Matn o'zgartirilsa, deshifrlash xato beradi (InvalidTag)
tampered = bytes([ct[0] ^ 1]) + ct[1:]
try:
    aes.decrypt(nonce, tampered, b"header")
except Exception as e:
    print("Buzilgan:", type(e).__name__)`,
  },
  {
    id: 'CODE-09',
    lang: 'Python',
    title: 'Parol kuchini baholash (entropiya)',
    desc: 'Parol uzunligi va belgilar turiga qarab taxminiy entropiyani hisoblash.',
    why: 'Nega uzun parol murakkab ko‘rinadigan qisqa paroldan yaxshi ekanini raqamda ko‘rish.',
    warn: 'Bu taxminiy baho: «Password1!» kabi keng tarqalgan parollar formula bo‘yicha kuchli ko‘rinsa ham, lug‘at hujumida darhol topiladi. Haqiqiy tekshiruv uchun ochiq parol ro‘yxatlari bilan solishtiring.',
    code: `import math, string

def entropy_bits(pw: str) -> float:
    pool = 0
    if any(c in string.ascii_lowercase for c in pw): pool += 26
    if any(c in string.ascii_uppercase for c in pw): pool += 26
    if any(c in string.digits for c in pw):          pool += 10
    if any(c in string.punctuation for c in pw):     pool += 32
    return len(pw) * math.log2(pool) if pool else 0.0

for p in ["parol", "Parol2026", "tulpor-qalam-olma-bulut"]:
    print(f"{p:28} {entropy_bits(p):6.1f} bit")`,
  },
  {
    id: 'CODE-10',
    lang: 'Python',
    title: 'SQL in’eksiya: zaif va xavfsiz so‘rov',
    desc: 'SQLite misolida foydalanuvchi kiritishini so‘rovga qo‘shish nega xavfli va parametrli so‘rov qanday himoyalaydi.',
    why: 'Eng ko‘p uchraydigan veb zaifliklardan birini tushunish va oldini olish.',
    warn: 'Foydalanuvchi matnini SQL satriga qo‘shish hujumchiga butun bazani o‘qish, o‘zgartirish yoki o‘chirish imkonini beradi. Bu ma’lumotlar sizib chiqishi va jinoiy javobgarlikka olib kelishi mumkin. Zaif variantni faqat shu lokal namunada sinang.',
    code: `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE users(name TEXT, role TEXT)")
db.executemany("INSERT INTO users VALUES (?, ?)", [("ali", "talaba"), ("admin", "admin")])

user_input = "x' OR '1'='1"

# ZAIF: kiritish SQL ning bir qismiga aylanadi
bad = db.execute(f"SELECT * FROM users WHERE name = '{user_input}'").fetchall()
print("Zaif so'rov:", bad)          # barcha qatorlar chiqadi!

# XAVFSIZ: parametr alohida uzatiladi, ma'lumot sifatida qaraladi
good = db.execute("SELECT * FROM users WHERE name = ?", (user_input,)).fetchall()
print("Parametrli:", good)          # []`,
  },
  {
    id: 'CODE-11',
    lang: 'JavaScript',
    title: 'XSS: matnni xavfsiz chiqarish',
    desc: 'Foydalanuvchi matnini sahifaga qo‘yishda innerHTML o‘rniga textContent ishlatish.',
    why: 'Veb sahifada begona skript ishga tushishining (XSS) oldini olish.',
    warn: 'innerHTML orqali tekshirilmagan matnni chiqarsangiz, hujumchi skript kiritib, foydalanuvchi sessiyasi yoki parolini o‘g‘irlashi mumkin.',
    code: `const userInput = '<img src=x onerror="alert(1)">';
const box = document.querySelector('#comment');

// ZAIF: HTML sifatida talqin qilinadi, onerror ishga tushadi
// box.innerHTML = userInput;

// XAVFSIZ: oddiy matn sifatida ko'rsatiladi
box.textContent = userInput;

// HTML kerak bo'lsa: DOMPurify kabi tekshirilgan kutubxonadan foydalaning
// box.innerHTML = DOMPurify.sanitize(userInput);`,
  },
  {
    id: 'CODE-12',
    lang: 'Python',
    title: 'Jurnaldan brute-force urinishlarini topish',
    desc: 'SSH jurnalidagi muvaffaqiyatsiz kirishlarni IP bo‘yicha sanash.',
    why: 'Parolni taxmin qilish hujumini erta payqash (SOC tahlilining oddiy ko‘rinishi).',
    warn: 'Faqat o‘z serveringiz jurnalini tahlil qiling. Bu skript hech narsani bloklamaydi: faqat hisoblaydi. IP ni avtomatik bloklashda xato qilsangiz, haqiqiy foydalanuvchini yoki o‘zingizni ham chiqarib yuborishingiz mumkin.',
    code: `import re
from collections import Counter

# Namuna qatorlar; haqiqiyda: open('/var/log/auth.log')
log = """
Failed password for root from 203.0.113.5 port 4410 ssh2
Failed password for admin from 203.0.113.5 port 4411 ssh2
Failed password for root from 203.0.113.5 port 4412 ssh2
Accepted password for ali from 198.51.100.7 port 5500 ssh2
Failed password for user from 192.0.2.9 port 6001 ssh2
""".strip().splitlines()

pat = re.compile(r"Failed password for .* from (\\d+\\.\\d+\\.\\d+\\.\\d+)")
counts = Counter(m.group(1) for line in log if (m := pat.search(line)))

THRESHOLD = 3
for ip, n in counts.most_common():
    print(f"{ip:15} {n} ta xato", "<-- shubhali" if n >= THRESHOLD else "")`,
  },
  {
    id: 'CODE-13',
    lang: 'Python',
    title: 'Lokal port tekshirgich (faqat o‘z kompyuteringiz)',
    desc: 'Kompyuteringizda qaysi portlar ochiqligini tekshirish. Skript faqat lokal manzillar bilan ishlaydi.',
    why: 'Keraksiz ochiq xizmatlarni topish: hujum yuzasini kamaytirishning birinchi qadami.',
    warn: 'Boshqa odamning yoki tashkilotning tarmog‘ini ruxsatsiz skanerlash qonunga xilof va jinoiy javobgarlikka olib kelishi mumkin. Shu sabab skript faqat 127.0.0.1 ga ulanadi.',
    code: `import socket

HOST = "127.0.0.1"   # ataylab faqat o'z kompyuteringiz
COMMON = {22: "SSH", 80: "HTTP", 443: "HTTPS", 3306: "MySQL", 5432: "PostgreSQL", 8080: "HTTP-alt"}

for port, name in COMMON.items():
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.settimeout(0.5)
        is_open = s.connect_ex((HOST, port)) == 0
    print(f"{port:5} {name:11}", "OCHIQ" if is_open else "yopiq")`,
  },
  {
    id: 'CODE-14',
    lang: 'Python',
    title: 'TOTP: bir martalik kod (ikki bosqichli tasdiq)',
    desc: 'RFC 6238 bo‘yicha 30 soniyalik 6 xonali kodni hisoblash: Google Authenticator g‘oyasi.',
    why: 'Ikki bosqichli tasdiq (MFA) kod qanday hosil bo‘lishini tushunish.',
    warn: 'Maxfiy kalit (secret) o‘g‘irlansa, hujumchi ham to‘g‘ri kodlarni yaratadi. Uni ochiq joyda, skrinshotda yoki repozitoriyda saqlamang. Haqiqiy loyihada tayyor kutubxona (pyotp) ishlating.',
    code: `import base64, hashlib, hmac, struct, time

def totp(secret_b32: str, step: int = 30, digits: int = 6, now: float | None = None) -> str:
    key = base64.b32decode(secret_b32)
    counter = int((now if now is not None else time.time()) // step)
    mac = hmac.new(key, struct.pack(">Q", counter), hashlib.sha1).digest()
    offset = mac[-1] & 0x0F
    code = (struct.unpack(">I", mac[offset:offset + 4])[0] & 0x7FFFFFFF) % 10**digits
    return str(code).zfill(digits)

SECRET = "JBSWY3DPEHPK3PXP"      # faqat namuna kalit
print(totp(SECRET))`,
  },
  {
    id: 'CODE-15',
    lang: 'Bash',
    title: 'SSH xavfsizligi: parol o‘rniga kalit',
    desc: 'SSH ga kalit bilan kirishni sozlash va parol orqali kirishni o‘chirish bosqichlari.',
    why: 'Serverga parolni taxmin qilib kirish hujumlarini deyarli imkonsiz qilish.',
    warn: 'Kalit bilan kirish ishlashini tekshirmasdan turib parolni o‘chirsangiz, serverga umuman kira olmay qolasiz. Har doim yangi terminalda sinab ko‘ring va eski sessiyani yopmang.',
    code: `# 1) O'z kompyuteringizda kalit yarating
ssh-keygen -t ed25519 -C "talaba@kompyuter"

# 2) Ochiq kalitni serverga qo'ying
ssh-copy-id talaba@server.example

# 3) KALIT BILAN KIRISHNI SINAB KO'RING (yangi terminalda!)
ssh talaba@server.example

# 4) Faqat shundan keyin /etc/ssh/sshd_config da:
#    PasswordAuthentication no
#    PermitRootLogin no
sudo sshd -t && sudo systemctl reload ssh   # xatoni oldindan tekshiradi`,
  },
  {
    id: 'CODE-16',
    lang: 'Bash',
    title: 'Xavfli fayl ruxsatlarini topish',
    desc: 'Hamma yoza oladigan fayllar va SUID bitli dasturlarni qidirish.',
    why: 'Imtiyozni oshirish uchun ishlatilishi mumkin bo‘lgan noto‘g‘ri ruxsatlarni topish.',
    warn: 'Skript faqat qidiradi, o‘zgartirmaydi. Topilgan ruxsatni ko‘r-ko‘rona o‘zgartirish (masalan chmod -R 777 yoki SUID ni olib tashlash) tizim dasturlarini ishdan chiqarishi mumkin: avval nima uchun kerakligini aniqlang.',
    code: `#!/usr/bin/env bash
set -euo pipefail

echo "== Hamma yoza oladigan fayllar (/etc) =="
find /etc -xdev -type f -perm -0002 2>/dev/null || true

echo "== SUID bitli dasturlar =="
find / -xdev -type f -perm -4000 2>/dev/null | sort

echo "== Parolsiz hisoblar =="
sudo awk -F: '($2 == "") {print $1}' /etc/shadow`,
  },
  {
    id: 'CODE-17',
    lang: 'PowerShell',
    title: 'Windows xavfsizlik holatini tekshirish',
    desc: 'Defender va Firewall yoqilganini hamda oxirgi yangilanishlarni ko‘rish.',
    why: 'Kompyuter asosiy himoyalar bilan ishlayotganini tez tekshirish.',
    warn: 'Faqat holatni o‘qiydi. Himoyani (Defender yoki Firewall) «tezlik uchun» o‘chirib qo‘yish kompyuterni zararli dasturlarga ochiq qoldiradi.',
    code: `Write-Host "== Defender =="
Get-MpComputerStatus | Select-Object AntivirusEnabled, RealTimeProtectionEnabled, AntivirusSignatureLastUpdated

Write-Host "== Firewall profillari =="
Get-NetFirewallProfile | Select-Object Name, Enabled

Write-Host "== Oxirgi 5 yangilanish =="
Get-HotFix | Sort-Object InstalledOn -Descending | Select-Object -First 5 HotFixID, InstalledOn`,
  },
  {
    id: 'CODE-18',
    lang: 'C++',
    title: 'Bufer to‘lib ketishi: zaif va xavfsiz nusxalash',
    desc: 'strcpy va chegarali nusxalashni solishtirish.',
    why: 'Xotira xatosi qanday zaiflikka aylanishini va uni qanday oldini olishni tushunish.',
    warn: 'Chegarasiz nusxalash (strcpy, gets) bufer to‘lishiga va kodni masofadan bajarishga olib kelishi mumkin. Zaif variant faqat o‘quv uchun, uni ishlab chiqarishga qo‘ymang.',
    code: `#include <cstring>
#include <iostream>
#include <string>

// ZAIF (o'quv uchun, chaqirmang): uzun matn buferdan oshib ketadi
// void bad(const char* in) { char buf[8]; strcpy(buf, in); }

// XAVFSIZ: chegarani tekshiradi
void safe(const char* in) {
    char buf[8];
    std::strncpy(buf, in, sizeof(buf) - 1);
    buf[sizeof(buf) - 1] = '\\0';
    std::cout << buf << "\\n";
}

int main() {
    safe("Juda uzun kiritilgan matn");        // kesiladi, dastur buzilmaydi
    std::string s = "std::string ham xavfsiz";  // yanada yaxshi: C++ satrlari
    std::cout << s << "\\n";
}`,
  },
];
