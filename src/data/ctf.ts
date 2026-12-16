export type CtfCategory = 'Crypto' | 'Forensics' | 'Network' | 'WebLogic';
export type CtfDifficulty = 'Easy' | 'Medium' | 'Hard';

export interface CtfChallenge {
  readonly id: string;
  readonly title: string;
  readonly category: CtfCategory;
  readonly difficulty: CtfDifficulty;
  readonly prompt: string;
  /** Qisqa artefakt (shifrlangan matn): sahifada bevosita ko‘rsatiladi */
  readonly inline: string;
  /** Terminalda ochiladigan fayllar: nom → mazmun */
  readonly files: Readonly<Record<string, string>>;
  readonly hints: readonly string[];
  /** Bayroq ochiq saqlanmaydi: faqat tasodifiy tuz va SHA-256( tuz + ":" + bayroq ). */
  readonly flagSalt: string;
  readonly flagSha256: string;
}

// Yangi vazifa qo‘shish: `node scripts/ctf-hash.mjs <tuz> "FLAG{...}"` natijasini flagSha256 ga qo‘ying.
export const CTF_CHALLENGES: readonly CtfChallenge[] = [
 {
  "id": "caesar-warmup",
  "title": "Sezar: birinchi qadam",
  "category": "Crypto",
  "difficulty": "Easy",
  "prompt": "Quyidagi xabar Sezar shifri bilan shifrlangan (harflar bir xil sondan siljitilgan). Xabarni oching va ichidagi bayroqni toping.",
  "files": {},
  "inline": "dfxmnwns cfgfw: KQFL{xjefw_txts_gzenqfin}",
  "hints": [
   "Harflar siljitilgan, raqam va belgilar o‘z joyida.",
   "Siljish 1 dan 25 gacha: hammasini sinab ko‘rish mumkin. Kripto lab A1 yordam beradi.",
   "Siljish 5."
  ],
  "flagSalt": "3a37dfe70239",
  "flagSha256": "33d07ac7f4bde89b35e0f100082bc6c9989b2be096bce66c75f9347c8aab3f88"
 },
 {
  "id": "base64-not-crypto",
  "title": "Base64 — shifr emas",
  "category": "Crypto",
  "difficulty": "Easy",
  "prompt": "Bu matn «sirli» ko‘rinadi, lekin kalit yo‘q. Uni oddiy dekodlash bilan o‘qing.",
  "files": {
   "secret.b64": "VGFicmlrbGF5bWl6ISBGTEFHe2Jhc2U2NF9zaGlmcl9lbWFzfQ=="
  },
  "inline": "",
  "hints": [
   "Oxiridagi «=» belgisi odatda Base64 belgisi.",
   "Terminalda: base64 -d fayl.",
   "Fayl nomi: secret.b64"
  ],
  "flagSalt": "3e0fa6c8bbc2",
  "flagSha256": "b4456f47bd59f9b0f9b6868830cc168d8232b53266e2330ba7640efd46afee04"
 },
 {
  "id": "xor-single-byte",
  "title": "XOR: bir baytli kalit",
  "category": "Crypto",
  "difficulty": "Medium",
  "prompt": "Quyidagi hex qator bayroqning har bir harfini bitta bayt kalit bilan XOR qilish natijasi. Kalitni toping va bayroqni tiklang.",
  "files": {},
  "inline": "6c666b6d5152455875414b46435e751e1857",
  "hints": [
   "Bayroq «FLAG{» bilan boshlanadi: birinchi harf F (0x46) bilan XOR kalitni beradi.",
   "Kripto lab A2 (XOR oqimi) bilan mashq qiling.",
   "Kalit 0x2A (o‘nlikda 42)."
  ],
  "flagSalt": "a299e490bbed",
  "flagSha256": "6b9ba7de1c2a4d1f4dc4cf3eff3ba8bbe6727eebdeda9419d9a274f028bc0efa"
 },
 {
  "id": "reverse-rot13",
  "title": "Ikki qatlam: teskari + ROT13",
  "category": "Crypto",
  "difficulty": "Medium",
  "prompt": "Matn avval ROT13 bilan, keyin teskari yozib shifrlangan. Qatlamlarni teskari tartibda ochib bayroqni toping.",
  "files": {},
  "inline": "}31gbe_ni_venxfrg{TNYS",
  "hints": [
   "Ikki amal bor: tartibga e’tibor bering.",
   "Avval qatorni teskari yozing, so‘ng ROT13 (Sezar, siljish 13) qiling.",
   "Teskari yozilgan matnda «}» boshida turibdi."
  ],
  "flagSalt": "2cf3dfc8df07",
  "flagSha256": "43044b643d5ca4f9c90fbf0c419f31017fcc2082d82dc5aedc4a416992ab06c4"
 },
 {
  "id": "vigenere-key",
  "title": "Vijiner: kalit so‘z",
  "category": "Crypto",
  "difficulty": "Hard",
  "prompt": "Matn Vijiner shifri bilan shifrlangan. Kalit — ingliz tilidagi bitta so‘z (5 harf). Kalitsiz harflar chastotasi yordam bermaydi: maslahatlarni ishlating.",
  "files": {},
  "inline": "HJBK{mkhjrvt_ibpzv_azfvt}",
  "hints": [
   "Kalit mavzu bilan bog‘liq: kiber…",
   "Kalitning birinchi harfi C.",
   "Kalit: CYBER. Kripto lab A1 da Vijiner bilan tekshirib ko‘ring."
  ],
  "flagSalt": "413df4f73ef8",
  "flagSha256": "7d2dd004b89dfc8a7a16ae159e4ebbb8d750aa44906d08dae3407131d242c04e"
 },
 {
  "id": "auth-bruteforce",
  "title": "Kim parolni terib ko‘ryapti?",
  "category": "Forensics",
  "difficulty": "Easy",
  "prompt": "Serverning auth.log faylida «Failed password» yozuvlari ko‘p. Eng ko‘p urinish qilgan IP-manzilni toping. Bayroq: FLAG{IP-manzil}.",
  "files": {
   "auth.log": "Dec  2 03:45:37 srv sshd[2045]: Accepted publickey for deploy from 10.0.0.8 port 57465 ssh2\nDec  2 03:15:38 srv sshd[2015]: Accepted publickey for deploy from 10.0.0.8 port 40459 ssh2\nDec  2 04:19:17 srv sshd[3035]: Failed password for root from 203.0.113.9 port 43075 ssh2\nDec  2 04:43:45 srv sshd[3036]: Failed password for root from 203.0.113.9 port 58890 ssh2\nDec  2 03:12:14 srv sshd[2012]: Accepted publickey for deploy from 10.0.0.8 port 48731 ssh2\nDec  2 04:40:51 srv sshd[3039]: Failed password for root from 198.51.100.77 port 41245 ssh2\nDec  2 04:46:23 srv sshd[3021]: Failed password for root from 185.220.101.4 port 58672 ssh2\nDec  2 03:42:51 srv sshd[2042]: Accepted publickey for deploy from 10.0.0.2 port 57364 ssh2\nDec  2 03:36:39 srv sshd[2036]: Accepted publickey for deploy from 10.0.0.8 port 59602 ssh2\nDec  2 04:16:26 srv sshd[3031]: Failed password for root from 185.220.101.4 port 42060 ssh2\nDec  2 03:06:54 srv sshd[2006]: Accepted publickey for deploy from 10.0.0.5 port 55911 ssh2\nDec  2 03:03:10 srv sshd[2003]: Accepted publickey for deploy from 10.0.0.6 port 41084 ssh2\nDec  2 03:33:17 srv sshd[2033]: Accepted publickey for deploy from 10.0.0.9 port 56304 ssh2\nDec  2 03:57:32 srv sshd[2057]: Accepted publickey for deploy from 10.0.0.4 port 45136 ssh2\nDec  2 03:24:52 srv sshd[2024]: Accepted publickey for deploy from 10.0.0.3 port 45246 ssh2\nDec  2 03:18:17 srv sshd[2018]: Accepted publickey for deploy from 10.0.0.5 port 41463 ssh2\nDec  2 04:35:58 srv sshd[3020]: Failed password for root from 185.220.101.4 port 58613 ssh2\nDec  2 03:51:30 srv sshd[2051]: Accepted publickey for deploy from 10.0.0.9 port 57017 ssh2\nDec  2 04:38:23 srv sshd[3041]: Failed password for root from 198.51.100.77 port 59466 ssh2\nDec  2 04:06:25 srv sshd[3034]: Failed password for root from 203.0.113.9 port 40752 ssh2\nDec  2 04:43:13 srv sshd[3026]: Failed password for root from 185.220.101.4 port 51673 ssh2\nDec  2 03:39:12 srv sshd[2039]: Accepted publickey for deploy from 10.0.0.5 port 57850 ssh2\nDec  2 04:27:20 srv sshd[3025]: Failed password for root from 185.220.101.4 port 43474 ssh2\nDec  2 04:59:32 srv sshd[3037]: Failed password for root from 203.0.113.9 port 50321 ssh2\nDec  2 04:49:39 srv sshd[3038]: Failed password for root from 203.0.113.9 port 59898 ssh2\nDec  2 04:59:30 srv sshd[3030]: Failed password for root from 185.220.101.4 port 45288 ssh2\nDec  2 03:30:59 srv sshd[2030]: Accepted publickey for deploy from 10.0.0.7 port 40845 ssh2\nDec  2 04:26:10 srv sshd[3033]: Failed password for root from 185.220.101.4 port 41877 ssh2\nDec  2 03:27:34 srv sshd[2027]: Accepted publickey for deploy from 10.0.0.4 port 40463 ssh2\nDec  2 03:00:45 srv sshd[2000]: Accepted publickey for deploy from 10.0.0.8 port 56446 ssh2\nDec  2 04:32:30 srv sshd[3028]: Failed password for root from 185.220.101.4 port 49069 ssh2\nDec  2 04:59:35 srv sshd[3040]: Failed password for root from 198.51.100.77 port 50356 ssh2\nDec  2 03:09:39 srv sshd[2009]: Accepted publickey for deploy from 10.0.0.6 port 43223 ssh2\nDec  2 04:18:46 srv sshd[3022]: Failed password for root from 185.220.101.4 port 48785 ssh2\nDec  2 03:54:24 srv sshd[2054]: Accepted publickey for deploy from 10.0.0.3 port 40160 ssh2\nDec  2 04:06:26 srv sshd[3024]: Failed password for root from 185.220.101.4 port 43159 ssh2\nDec  2 03:48:21 srv sshd[2048]: Accepted publickey for deploy from 10.0.0.4 port 48632 ssh2\nDec  2 04:00:36 srv sshd[3032]: Failed password for root from 185.220.101.4 port 48422 ssh2\nDec  2 04:42:45 srv sshd[3023]: Failed password for root from 185.220.101.4 port 44345 ssh2\nDec  2 03:21:54 srv sshd[2021]: Accepted publickey for deploy from 10.0.0.7 port 44419 ssh2\nDec  2 04:46:21 srv sshd[3027]: Failed password for root from 185.220.101.4 port 43483 ssh2\nDec  2 04:37:14 srv sshd[3029]: Failed password for root from 185.220.101.4 port 49536 ssh2"
  },
  "inline": "",
  "hints": [
   "Faqat «Failed password» qatorlari kerak: grep.",
   "IP har qatorda «from» so‘zidan keyin. cut yoki sort | uniq -c yordam beradi.",
   "grep Failed auth.log | cut -d \" \" -f 12 | sort | uniq -c | sort -r"
  ],
  "flagSalt": "0d4bdcc7d745",
  "flagSha256": "1d8511150c74bbdd195da3b9227d69603b07586bca2946199921e1b15d63f354"
 },
 {
  "id": "odd-port",
  "title": "G‘alati port",
  "category": "Network",
  "difficulty": "Easy",
  "prompt": "Trafik jurnalidagi barcha ulanishlar odatiy portlarga (80, 443, 53) ketadi — bittasidan tashqari. Hajmi katta, shubhali ulanish qaysi portga ketmoqda? Bayroq: FLAG{port}.",
  "files": {
   "capture.log": "09:00:00 10.0.0.8:57738 -> 93.184.216.34:443 TCP len=760\n09:00:07 10.0.0.8:48354 -> 142.250.1.100:443 TCP len=865\n09:00:14 10.0.0.5:40765 -> 93.184.216.34:80 TCP len=76\n09:00:21 10.0.0.6:53693 -> 142.250.1.100:443 TCP len=330\n09:00:28 10.0.0.6:59452 -> 93.184.216.34:80 TCP len=151\n09:01:35 10.0.0.5:56844 -> 93.184.216.34:443 TCP len=899\n09:01:42 10.0.0.6:57054 -> 8.8.8.8:53 UDP len=832\n09:01:49 10.0.0.8:41843 -> 8.8.8.8:53 UDP len=733\n09:01:56 10.0.0.5:55418 -> 93.184.216.34:80 TCP len=119\n09:01:03 10.0.0.5:53076 -> 93.184.216.34:80 TCP len=784\n09:02:10 10.0.0.6:58402 -> 93.184.216.34:80 TCP len=342\n09:02:17 10.0.0.6:52279 -> 93.184.216.34:80 TCP len=427\n09:02:24 10.0.0.6:57982 -> 142.250.1.100:443 TCP len=890\n09:02:31 10.0.0.6:46157 -> 8.8.8.8:53 UDP len=222\n09:02:38 10.0.0.8:45039 -> 142.250.1.100:443 TCP len=556\n09:03:45 10.0.0.5:57145 -> 8.8.8.8:53 UDP len=779\n09:03:52 10.0.0.6:45654 -> 93.184.216.34:443 TCP len=146\n09:03:59 10.0.0.6:57915 -> 8.8.8.8:53 UDP len=808\n09:03:06 10.0.0.6:43301 -> 93.184.216.34:80 TCP len=78\n09:03:13 10.0.0.8:59083 -> 93.184.216.34:80 TCP len=374\n09:04:20 10.0.0.8:52886 -> 93.184.216.34:443 TCP len=449\n09:04:27 10.0.0.8:56671 -> 93.184.216.34:80 TCP len=167\n09:04:34 10.0.0.5:52753 -> 93.184.216.34:80 TCP len=401\n09:04:41 10.0.0.8:50171 -> 8.8.8.8:53 UDP len=102\n09:04:48 10.0.0.8:45315 -> 93.184.216.34:80 TCP len=359\n09:05:55 10.0.0.6:51705 -> 8.8.8.8:53 UDP len=197\n09:05:02 10.0.0.6:40309 -> 93.184.216.34:80 TCP len=680\n09:05:09 10.0.0.8:53849 -> 142.250.1.100:443 TCP len=424\n09:05:16 10.0.0.8:56914 -> 93.184.216.34:80 TCP len=90\n09:05:23 10.0.0.5:57665 -> 8.8.8.8:53 UDP len=208\n09:06:30 10.0.0.5:43823 -> 93.184.216.34:443 TCP len=587\n09:06:44 10.0.0.6:51720 -> 45.9.148.21:4444 TCP len=48210\n09:06:37 10.0.0.8:52273 -> 93.184.216.34:443 TCP len=125\n09:06:46 10.0.0.6:51721 -> 45.9.148.21:4444 TCP len=51934\n09:06:44 10.0.0.6:47084 -> 8.8.8.8:53 UDP len=604\n09:06:51 10.0.0.5:44145 -> 93.184.216.34:80 TCP len=168\n09:06:58 10.0.0.6:43519 -> 142.250.1.100:443 TCP len=804\n09:07:05 10.0.0.5:48603 -> 142.250.1.100:443 TCP len=691\n09:07:12 10.0.0.6:51396 -> 93.184.216.34:443 TCP len=545\n09:07:19 10.0.0.6:58205 -> 93.184.216.34:443 TCP len=591\n09:07:26 10.0.0.5:54940 -> 8.8.8.8:53 UDP len=659\n09:07:33 10.0.0.6:42262 -> 93.184.216.34:443 TCP len=857\n09:08:40 10.0.0.5:50224 -> 142.250.1.100:443 TCP len=331\n09:08:47 10.0.0.8:45516 -> 93.184.216.34:80 TCP len=392\n09:08:54 10.0.0.6:50574 -> 8.8.8.8:53 UDP len=801\n09:08:01 10.0.0.8:53207 -> 142.250.1.100:443 TCP len=381\n09:08:08 10.0.0.5:55171 -> 93.184.216.34:80 TCP len=285\n09:09:15 10.0.0.8:51472 -> 8.8.8.8:53 UDP len=479\n09:09:22 10.0.0.8:46975 -> 142.250.1.100:443 TCP len=218\n09:09:29 10.0.0.6:54132 -> 93.184.216.34:80 TCP len=334\n09:09:36 10.0.0.6:50486 -> 93.184.216.34:443 TCP len=332\n09:09:43 10.0.0.6:44763 -> 8.8.8.8:53 UDP len=618"
  },
  "inline": "",
  "hints": [
   "Odatiy portlarni chiqarib tashlang: grep -v.",
   "Odatiy portlar: 443, 80, 53. Ularni grep -v bilan ketma-ket chiqarib tashlang.",
   "grep -v \":443 \" capture.log | grep -v \":80 \" | grep -v \":53 \""
  ],
  "flagSalt": "87a4389ecc0a",
  "flagSha256": "d82faff8ecd35f053eb3f8d9088d3ead078e480c96d56420cfea5fe61da2310b"
 },
 {
  "id": "encoded-sqli",
  "title": "Kodlangan SQL in’eksiya",
  "category": "WebLogic",
  "difficulty": "Medium",
  "prompt": "Veb-server logida URL-kodlangan (%20, %27 …) shubhali so‘rov bor. Uni toping, dekodlang va hujumchi qaysi jadvaldan ma’lumot o‘qiganini aniqlang. Bayroq: FLAG{jadval_nomi}.",
  "files": {
   "access.log": "198.51.100.53 - - [02/Dec/2026:11:00:26 +0500] \"GET / HTTP/1.1\" 200 4352\n198.51.100.53 - - [02/Dec/2026:11:01:54 +0500] \"GET /about HTTP/1.1\" 200 3776\n198.51.100.32 - - [02/Dec/2026:11:02:41 +0500] \"GET / HTTP/1.1\" 200 3574\n198.51.100.56 - - [02/Dec/2026:11:03:11 +0500] \"GET /courses?id=1 HTTP/1.1\" 200 4878\n198.51.100.54 - - [02/Dec/2026:11:04:16 +0500] \"GET /courses?id=9 HTTP/1.1\" 200 3696\n198.51.100.59 - - [02/Dec/2026:11:05:51 +0500] \"GET /news HTTP/1.1\" 200 3075\n198.51.100.10 - - [02/Dec/2026:11:06:02 +0500] \"GET /about HTTP/1.1\" 200 1289\n198.51.100.52 - - [02/Dec/2026:11:07:54 +0500] \"GET /courses?id=18 HTTP/1.1\" 200 445\n198.51.100.59 - - [02/Dec/2026:11:08:13 +0500] \"GET /courses?id=30 HTTP/1.1\" 200 3326\n198.51.100.15 - - [02/Dec/2026:11:09:35 +0500] \"GET /about HTTP/1.1\" 200 4715\n198.51.100.59 - - [02/Dec/2026:11:10:00 +0500] \"GET /about HTTP/1.1\" 200 3003\n198.51.100.24 - - [02/Dec/2026:11:11:29 +0500] \"GET /about HTTP/1.1\" 200 2834\n198.51.100.15 - - [02/Dec/2026:11:12:36 +0500] \"GET /about HTTP/1.1\" 200 1185\n198.51.100.11 - - [02/Dec/2026:11:13:17 +0500] \"GET / HTTP/1.1\" 200 1817\n198.51.100.45 - - [02/Dec/2026:11:14:46 +0500] \"GET /about HTTP/1.1\" 200 4156\n198.51.100.52 - - [02/Dec/2026:11:15:42 +0500] \"GET /courses?id=22 HTTP/1.1\" 200 3146\n198.51.100.30 - - [02/Dec/2026:11:16:38 +0500] \"GET /courses?id=31 HTTP/1.1\" 200 4300\n203.0.113.45 - - [02/Dec/2026:11:17:30 +0500] \"GET /courses?id=1%20UNION%20SELECT%20login%2Cpass%20FROM%20admin_users-- HTTP/1.1\" 200 8812\n198.51.100.30 - - [02/Dec/2026:11:17:53 +0500] \"GET / HTTP/1.1\" 200 4314\n198.51.100.18 - - [02/Dec/2026:11:18:01 +0500] \"GET /courses?id=31 HTTP/1.1\" 200 2379\n198.51.100.58 - - [02/Dec/2026:11:19:29 +0500] \"GET /courses?id=13 HTTP/1.1\" 200 2541\n198.51.100.42 - - [02/Dec/2026:11:20:53 +0500] \"GET /news HTTP/1.1\" 200 2790\n198.51.100.23 - - [02/Dec/2026:11:21:37 +0500] \"GET /news HTTP/1.1\" 200 828\n198.51.100.56 - - [02/Dec/2026:11:22:46 +0500] \"GET /courses?id=42 HTTP/1.1\" 200 4253\n198.51.100.49 - - [02/Dec/2026:11:23:05 +0500] \"GET /courses?id=33 HTTP/1.1\" 200 4307\n198.51.100.30 - - [02/Dec/2026:11:24:42 +0500] \"GET /courses?id=22 HTTP/1.1\" 200 1784\n198.51.100.14 - - [02/Dec/2026:11:25:35 +0500] \"GET /courses?id=12 HTTP/1.1\" 200 4625\n198.51.100.43 - - [02/Dec/2026:11:26:55 +0500] \"GET / HTTP/1.1\" 200 2059\n198.51.100.11 - - [02/Dec/2026:11:27:29 +0500] \"GET /about HTTP/1.1\" 200 3814\n198.51.100.42 - - [02/Dec/2026:11:28:54 +0500] \"GET /about HTTP/1.1\" 200 4508\n198.51.100.23 - - [02/Dec/2026:11:29:50 +0500] \"GET /news HTTP/1.1\" 200 1419"
  },
  "inline": "",
  "hints": [
   "Normal so‘rovlar /courses?id=raqam ko‘rinishida. Shubhali so‘rovda «%» belgilari ko‘p.",
   "grep \"%\" access.log. «%20» — bo‘shliq. «FROM» dan keyingi so‘z jadval nomi.",
   "FROM dan keyin admin… bilan boshlanadigan jadval turibdi."
  ],
  "flagSalt": "abc644441189",
  "flagSha256": "5628506896c1ac3ea8cd4a97bb3f240c0142ed98a3b55e3b78cdfcd492efcb7c"
 },
 {
  "id": "jwt-readable",
  "title": "JWT ichida nima bor?",
  "category": "WebLogic",
  "difficulty": "Medium",
  "prompt": "Saytdan olingan token (JWT). Ko‘pchilik uni «shifrlangan» deb o‘ylaydi. Uning ikkinchi qismini o‘qing: ichida nima turibdi?",
  "files": {
   "token.txt": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyIjoiYWxpIiwicm9sZSI6InN0dWRlbnQiLCJub3RlIjoiRkxBR3tqd3Rfc2hpZnJsYW5tYWdhbn0ifQ.c2lnbmF0dXJh"
  },
  "inline": "",
  "hints": [
   "JWT uch qismdan iborat, nuqta bilan ajratilgan: sarlavha.ma’lumot.imzo",
   "Ikkinchi qism — Base64. cut -d \".\" -f 2 bilan ajrating.",
   "cat token.txt | cut -d \".\" -f 2 | base64 -d"
  ],
  "flagSalt": "548b4e55154d",
  "flagSha256": "460473975d9a56d86707bbb2ccbc971678b5c233303c8c1d87505cbdfcbcfb99"
 }
];

export const CATEGORY_LABEL: Record<CtfCategory, string> = { Crypto: 'Kripto', Forensics: 'Forensika', Network: 'Tarmoq', WebLogic: 'Veb-loglar' };
export const DIFFICULTY_LABEL: Record<CtfDifficulty, string> = { Easy: 'Oson', Medium: 'O‘rta', Hard: 'Qiyin' };

export const ctfProgressId = (id: string): string => `ctf-${id}`;
export const ctfById = (id: string | undefined): CtfChallenge | undefined => CTF_CHALLENGES.find((c) => c.id === id);
