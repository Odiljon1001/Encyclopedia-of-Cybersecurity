# Encyclopedia of Cybersecurity

Kiberxavfsizlik bo‘yicha talabalar uchun o‘zbek tilidagi o‘quv qo‘llanma: 330 ta mavzu (hujumlar, kriptografiya, protokollar «oddiy tilda», firewall, himoya vositalari, asoslar, standartlar), 260 ta atama, OSI va TCP/IP simulyatori (qatlamlar, inkapsulyatsiya, sarlavhalar, NAT, ARP, test) va 13 ta animatsion amaliy mashq va 12 ta kripto laboratoriya (shifrlash studiyasi: o‘z matningizni Sezar, Vijiner, Atbash, Rail Fence, XOR, Base64, AES-GCM, RSA bilan shifrlash; Sezar/Vijiner, XOR, SHA-256, RSA 10 bosqich, Diffie–Hellman, elliptik egri chiziqlar va b.).

**Stack:** React 18 · TypeScript (strict, `any` yo‘q) · Vite · Tailwind CSS · Radix Dialog (shadcn uslubidagi UI) · Zustand · React Router (HashRouter) · lucide-react · Framer Motion · Vitest + React Testing Library.

## O‘rnatish va ishga tushirish

Node.js 20+ kerak.

```bash
npm install
npm run dev        # http://localhost:5173
```

| Buyruq | Vazifa |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` | Ma’lumotni generatsiya qiladi, tip tekshiradi, production build |
| `npm run preview` | Build’ni lokal ko‘rish |
| `npm test` | Barcha testlar (bir marta) |
| `npm run test:watch` | Testlar watch rejimida |
| `npm run lint` / `npm run format` | ESLint / Prettier |
| `npm run typecheck` | `tsc` tekshiruvi |
| `npm run data` | `legacy/data.js`, `legacy/protocols.json`, `legacy/network-data.js` dan `src/data/*.generated.json` ni qayta yaratadi |

## Env o‘zgaruvchilari

`.env.example` ni `.env` ga nusxalang. Faqat bitta ixtiyoriy o‘zgaruvchi bor: `VITE_SITE_URL`. Maxfiy kalitlar yo‘q va kerak ham emas (backend yo‘q).

## Struktura

```
src/
  components/{ui,layout,common}   UI primitivlar, qobiq/navigatsiya, umumiy komponentlar
  features/{home,entries,osi,labs,glossary,profile}   sahifalar (lazy)
  features/crypto/   kripto laboratoriyalar (kalkulyatorlar: calculators/)
  features/paths/    O‘quv yo‘llari (/yollar): trek sahifalari va mavzudagi qadam paneli (?track=); ma’lumot: data/paths.ts, mantiq: lib/paths.ts
  features/osi/      OSI/TCP-IP simulyatori (6 tab: qatlamlar, inkapsulyatsiya, sarlavhalar, NAT, ARP, test)
  lib/        sof mantiq: qidiruv, XP, validatsiya, PBKDF2, profil, SVG tekshiruvi, cryptoMath
  store/      zustand: auth, toast, theme
  data/       kontent (JSON), bo‘limlar, darajalar, mashq sxemalari
  test/       setup va yordamchilar
scripts/build-data.mjs   eski data.js → JSON (ID noyobligi, SVG allowlist tekshiruvi)
```

## Dizayn izohi

- **Ranglar:** neytral och/qora fon, indigo urg‘u; har bo‘limning o‘z urg‘u rangi (`data-section`). Barcha ranglar CSS tokenlari (HSL), light/dark uchun alohida; matn kontrasti WCAG AA.
- **Tipografiya/radius:** Inter/tizim shrifti, 6/8/12 px radius, ikki soya (`card`, `pop`).
- **UX:** mobil — pastki navigatsiya + «Bo‘limlar» oynasi; desktop — yuqori tab. Qidiruv/filtr/saralash URL’da (havolani ulashish mumkin). Mavzuda breadcrumb va oldingi/keyingi. Barcha tugmalar kamida 44 px. `prefers-reduced-motion` hurmat qilinadi.
- **Holatlar:** skeleton (lazy sahifalar), bo‘sh holat, xato chegarasi (ErrorBoundary), toast, tasdiqlash dialogi, inline validatsiya.
- **Foydalanish yo‘li:** profil yaratish 1 forma; mavzu → «o‘qildi» 2 klik; mashq → javob 2 klik.

## Cheklovlar (ochiq aytilgan)

1. **Backend yo‘q.** Hisoblar va progress faqat shu brauzerning `localStorage`ida. Boshqa qurilma/brauzerda ko‘rinmaydi; brauzer ma’lumotlari tozalansa, yo‘qoladi.
2. **Parol xeshlash haqiqiy xavfsizlik emas.** Parol PBKDF2-SHA256 + salt bilan xeshlanadi, lekin xesh ham shu brauzerda turadi: qurilmaga kirish imkoni bor odam uni ko‘ra oladi. Bu faqat talaba progressini ajratish uchun; haqiqiy autentifikatsiya server talab qiladi.
3. Faqat «talaba» roli; admin paneli va kontentni tahrirlash yo‘q (kontent `legacy/data.js` orqali yangilanadi).
4. Interfeys faqat o‘zbek tilida.
5. Kripto laboratoriyalar o‘quv maqsadida: kichik sonlar, «darslik» RSA (padding yo‘q), A8 faqat Q = d·G (imzo yo‘q), A9 — zanjir namunasi (haqiqiy sertifikat tekshirilmaydi). Faktorizatsiya 10¹² gacha.
6. XP: mavzu +5 (belgi olib tashlansa qaytariladi), mashq/o‘yin/OSI testi +30 (bir marta, 70% dan yuqori natija uchun). Darajalar: 0 / 150 / 500 / 1000 / 1700 XP (hammasi birga ≈ 2450 XP). Qiymatlar `src/data/levels.ts` da.
7. Tarmoq simulyatori namunaviy qiymatlar (IP, MAC, port) bilan ishlaydi: haqiqiy trafikni tahlil qilmaydi. Sarlavha baytlari/qiymatlari o‘quv misoli.
8. Xavfsizlik: React matnni avtomatik escape qiladi; `dangerouslySetInnerHTML` faqat build vaqtida allowlist bilan tekshirilgan vosita logotiplari uchun (qo‘shimcha runtime tekshiruvi bilan).

## Testlar

`npm test` — sof mantiq (qidiruv, XP, validatsiya, xeshlash, profil, SVG xavfsizligi, kontent yaxlitligi) va komponent/oqim testlari (bo‘lim qidiruvi, mavzu o‘qish, ro‘yxatdan o‘tish → chiqish → kirish, mashq XP, ConfirmDialog, ErrorBoundary, lug‘at).

## Qo‘shimcha imkoniyatlar (3-bosqich)

- **Hodisa stsenariylari** (`/hodisa`): 12 ta SOC/DFIR vaziyati, variantlar aralashtiriladi, har variantga izoh; birinchi to‘g‘ri javobga +30 XP.
- **Kod namunalari** (`/kod`): 18 ta o‘quv namuna (Python, JS, Bash, PowerShell, C++), har birida «Nima uchun» va oqibat haqida ogohlantirish, tilga qarab filtr, nusxalash tugmasi.
- **Global qidiruv**: `Ctrl/Cmd+K` yoki sarlavhadagi tugma; mavzu, atama, mashq, hodisa, kod, sahifalar bo‘yicha.
- **Saqlangan mavzular** (`/saqlangan`): yer belgilari brauzerda (`localStorage`) saqlanadi.
- **Progressni eksport/import** (Profil): JSON fayl. Importda faqat ma’lum identifikatorlar qabul qilinadi, XP fayldan o‘qilmaydi, qayta hisoblanadi.
- **Yutuq varaqasi** (`/sertifikat`): chop etish uchun sahifa.

### Cheklovlar
- Import faqat **qo‘shadi** (mavjud progress o‘chmaydi); XP `max(joriy, qayta hisoblangan)`.
- Yutuq varaqasi **norasmiy**: ma’lumot brauzerda, tekshiruv kodi yo‘q, soxtalashtirish mumkin. Diplom emas.
- Yer belgilari va progress faqat shu qurilmada; qurilmalar orasida o‘tkazish qo‘lda (eksport/import).
- Kod namunalari o‘quv uchun; firewall/server sozlamalarini avval sinov muhitida tekshiring.

## GitHub Pages'ga joylash (demo)

1. GitHub'da repozitoriy yarating va loyihani `main` shoxiga yuklang (`node_modules` va `dist` ni yuklamang; `.gitignore` bor).
2. Repozitoriy **Settings → Pages → Source: GitHub Actions** ni tanlang.
3. Har `push` da `.github/workflows/deploy.yml` tiplarni va testlarni tekshirib, saytni quradi va e’lon qiladi. Manzil: `https://<login>.github.io/<repo>/`.
4. Marshrutlar `#/` (HashRouter) bilan ishlaydi, shuning uchun sahifani yangilash 404 bermaydi.
Eslatma: ma’lumotlar (profil, progress) har bir foydalanuvchining o‘z brauzerida saqlanadi, serverda hech narsa yo‘q.

## Kontentni tahrirlash (backend siz)

Ma’lumotlar bazasi yo‘q, kontent fayllarda turadi:
- `content/overrides.json` — mavjud mavzularni **tahrirlash** (`edit`) va **yashirish** (`hide`);
- `content/glossary-added.json` — qo‘shimcha **atamalar** (`{"version":1,"add":[{"a":"ATAMA","d":"ta’rif"}]}`; mavjud atama qayta yozilmaydi);
- `content/added/<bo‘lim>/<mavzu-id>.json` — **yangi mavzular**, har biri alohida fayl (`{"version":1,"add":[{...}]}`), bo‘limlar: `atk`, `tl`, `crypt`, `proto`, `fw`, `std`, `fund`. Yangi mavzu = yangi fayl, shuning uchun git’da o‘zgarishlar aniq ko‘rinadi;
- `content/changelog.json` — qo‘lda yangiliklar.

`npm run data` (va `npm run build`) hammasini asosiy ma’lumotga qo‘llaydi va qat’iy tekshiradi (noma’lum ID, ruxsat etilmagan maydon, bo‘sh nom, band ID bo‘lsa build to‘xtaydi va barcha xatolarni ko‘rsatadi).

```json
{
  "version": 1,
  "edit": { "emotet": { "tas": "Yangi tavsif", "re": "" } },
  "add":  [ { "id": "yangi-mavzu", "section": "proto", "n": "Nomi", "ta": "Qisqa tavsif", "yr": "2020" } ],
  "hide": [ "eski-mavzu-id" ]
}
```

- `edit`: faqat berilgan maydonlar almashadi; bo‘sh satr (`""`) ixtiyoriy maydonni o‘chiradi.
- `add`: yangi mavzu; `id` — `a-z`, `0-9`, `-`; `section` — `atk | crypt | proto | fw | tl | fund | std`; `n` va `ta` majburiy.
- `hide`: mavzuni saytdan olib tashlaydi.
- Logotiplar (SVG) bu orqali o‘zgarmaydi: xavfsizlik uchun.

**Qulay yo‘l:** saytdagi `/#/admin` sahifasi (menyuda yo‘q) shu faylni formada tayyorlab beradi. U **faqat sizning brauzeringizda** qoralama saqlaydi, saytni hammaga o‘zgartirmaydi. Natijani `content/overrides.json` ga qo‘yib, GitHub’ga yuklang: Actions saytni qayta quradi. Avval mavjud faylni «Mavjud faylni yuklash» orqali oching, aks holda eski tahrirlar qoralamada bo‘lmaydi.

Cheklov: muharrir faqat mavzularni tahrirlaydi; atamalar, mashqlar, stsenariylar va kod namunalari hali `legacy/` fayllarida tahrirlanadi.

## Konfiguratsiya eslatmalari

- `vite.config.ts` (build) va `vitest.config.ts` (testlar) alohida; `vitest.config.ts` Vite sozlamasini `mergeConfig` bilan oladi va `defineConfig` ni `vitest/config` dan import qiladi.
- Vitest 3 Vite 6 bilan mos: `npm ls vite` da bitta versiya bo‘lishi kerak (Vitest 2 ichida Vite 5 bor edi, shu sabab `Plugin<any>[]` tip xatosi chiqishi mumkin).
- `tsconfig.app.json` da `baseUrl` yo‘q: `paths` shu fayldan nisbiy. Vite alias esa `vite.config.ts` da.
- Testlarda sonlar ma’lumotdan olinadi (`entriesOf('proto').length`), sarlavhalar `main` ichida qidiriladi (footerdagi sarlavhalar hisobga kirmasligi uchun).
- Node: `.nvmrc` va workflow'da 22.
- Bu o‘zgarishdan keyin `npm install` qiling (package-lock.json yangilanadi) va `package-lock.json` ni commit qiling: CI `npm ci` ishlatadi.

## O‘yinlar va boshlang‘ich yo‘l
- `/oyin`: 7 ta o‘yin (Fishingni top, Juftlikni top, Tezkor viktorina, Shifrni buz, Parol quruvchi, Zaiflikni top, Firewall navbatchisi). 70% va undan yuqori uchun har o‘yinda bir martalik +30 XP; rekord localStorage'da.
- Qiyinlik: «Avto» rejimda foydalanuvchi darajasiga qarab oson (1), o‘rta (2–3), qiyin (4–5); qo‘lda ham tanlash mumkin (`src/lib/difficulty.ts`). Qiyinlashganda savollar ko‘payadi, vaqt qisqaradi, murakkabroq elementlar qo‘shiladi.
- `/boshlash`: yangi boshlovchilar uchun 6 qadamli yo‘l (`src/data/startPath.ts`).
- «Oddiy tilda» izohi barcha o‘quv bo‘limlarida ko‘rsatiladi; matnlar `content/overrides.json` orqali qo‘shilgan.
- Ranglar: `src/index.css` (kontrast hisobi WCAG AA, har bo‘limning o‘z rangi).

## Kiber-razvedka (yangi tahdidlarni taklif qilish)
- `npm run scout` yoki haftalik GitHub Action (`.github/workflows/scout.yml`): CISA KEV ro‘yxatidagi yangi faol ekspluatatsiya qilinayotgan zaifliklarni topib, mavzu **qoralamasi** (`content/added/<id>.json`) yaratadi. Tasdiqlangach faylni `content/added/<bo‘lim>/` papkasiga ko‘chirish mumkin (build ichki papkalarni ham o‘qiydi).
- Action har qoralama uchun alohida Pull Request ochadi: **Merge** = saytga qo‘shish, **Close** = rad etish. Siz tasdiqlamaguningizcha hech narsa saytga tushmaydi.
- Manba matni ishonchsiz deb hisoblanadi: HTML olib tashlanadi, uzunlik cheklanadi, id faqat CVE shaklidan olinadi, sayt matnni oddiy matn sifatida ko‘rsatadi.
- Qoralama matni qisman inglizcha: tarjima va tahrirni PR ichida qiling. Faqat zaifliklar (Hujumlar bo‘limi) avtomatik topiladi; yangi protokol yoki firewall mavzusini `content/added/` ga qo‘lda yoki yordamchi bilan qo‘shish mumkin (`{"version":1,"add":[...]}` formati).
- Sozlash: GitHub → Settings → Actions → General → «Allow GitHub Actions to create and approve pull requests» yoqilgan bo‘lishi kerak.

## Yangiliklar (`/yangiliklar`)
- Saytdagi har bir o‘zgarish: nima (Qo‘shildi / Yangilandi / Tuzatildi / Olib tashlandi), qachon (sana va vaqt) va qaysi sahifada.
- Manba: `content/changelog.json` (qo‘lda yoziladi; `at` — vaqt mintaqali ISO, masalan `2026-12-01T13:45:00+05:00`) va `content/added/*.json` dagi tasdiqlangan yangi mavzular (ular avtomatik «Qo‘shildi» yozuviga aylanadi). `npm run data` ularni tekshirib `src/data/changelog.generated.json` ga yozadi; xato bo‘lsa, build to‘xtaydi.
- O‘qilmagan yangilik bo‘lsa, burger tugmasida qizil nuqta, menyuda va bosh sahifada son ko‘rinadi. «Ko‘rilgan» holat faqat brauzerda (localStorage) saqlanadi.

## Testlar (`/test`)

Burger menyudagi «Amaliyot» → «Testlar»: mavzuni tanlaysiz (Protokollar, Firewall, Hujumlar, OSI/TCP-IP va portlar, Kriptografiya), har safar 10 ta tasodifiy savol beriladi. Savollar mavjud ma’lumotdan avtomatik tuziladi (`src/lib/quiz.ts`): mavzulardagi savol-javoblar (`sv`), hujumlar ta’rifi, OSI savollari va port ro‘yxati. Yangi mavzu qo‘shilsa, `sv` maydoni bo‘lsa, testga o‘zi tushadi. Test XP bermaydi; OSI sahifasidagi «Test» yorlig‘i (XP beradi) o‘z holicha qoladi.

## CTF arena va log terminali

- **CTF arena** (`/ctf`): 9 vazifa, har biri uchun birinchi to‘g‘ri bayroqqa +30 XP (boshqa mashqlar kabi, bir marta). Bayroqlar repozitoriyda **ochiq saqlanmaydi**: `src/data/ctf.ts` da faqat tasodifiy tuz va `SHA-256(tuz:bayroq)` bor, tekshiruv brauzerda Web Crypto bilan. Yangi vazifa: tuz tanlang (kamida 8 belgi), `node scripts/ctf-hash.mjs <tuz> "FLAG{...}"` natijasini `flagSha256` ga yozing; bayroqning o‘zini faylga yozmang. Eslatma: xesh ham sayt bilan birga yuklanadi, qat’iyatli kishi uni brute-force qilishi mumkin: oson bayroq (`FLAG{123}`) ishlatmang.
- **Log terminali** (`LogTerminal`): hodisa stsenariylari S01, S02, S06, S07 da «Loglarni o‘zingiz tekshiring» bo‘limi; CTF vazifalaridagi fayllar ham shu terminalda ochiladi. Mantiq `src/lib/vfs.ts` (toza funksiyalar, `vfs.test.ts`), muhitlar `src/data/vfsScenarios.ts`. Buyruqlar: `ls cd pwd cat grep head tail wc sort uniq cut base64 -d echo clear help`, konveyer `|`. Hech narsa serverga yuborilmaydi; haqiqiy fayl tizimiga tegmaydi.
- **O‘quv yo‘llari** (`/yollar`): 4 kasbiy trek; mantiq `src/lib/paths.ts`.

## Noldan boshlash, rejimlar va o‘qituvchiga hisobot

- **Noldan boshlash** (`/yol-xaritasi`): kiberxavfsizlik nima, hujum/himoya bosqichlari, 7 kasb, 6 o‘rganish bosqichi, dasturlar jadvali, tashqi resurslar, qonun va axloq, 12 haftalik reja. Mazmun `src/data/roadmap.ts` da; ichki havolalar `roadmap.test.ts` bilan tekshiriladi. Tashqi havolalar (OverTheWire, TryHackMe va b.) qo‘lda yig‘ilgan: vaqti-vaqti bilan ishlashini tekshiring.
- **Davom eting** kartasi (bosh sahifa): boshlangan yo‘llardan eng ilgarisining keyingi qadami (`lib/continueLearning.ts`).
- **Seriya**: testlarda ketma-ket to‘g‘ri javoblar ochko ko‘paytirgichini (x1.5 / x2) beradi; **XP o‘zgarmaydi**.
- **O‘qish rejimlari** (`/yollar`): «Shablon bo‘yicha» (tavsiya etilgan qadam va tartibsiz modulda yumshoq ogohlantirish) va «Erkin o‘qish» (ogohlantirishsiz, «Avval tavsiya» belgisi). Hech narsa qulflanmaydi; rejimni almashtirish progress va XP ga tegmaydi. Sozlama brauzerda (`enc.prefs.v1:<login>`) va progress faylida saqlanadi.
- **O‘qituvchiga hisobot**: yo‘lning moduli birinchi marta to‘liq tugaganda hisobot yozuvi (o‘zbek va rus matni, sana `DD.MM.YYYY`, vaqt `HH:MM`, tekshiruv kodi) yaratiladi. Holatlar: `sent`, `queued`, `manual`, `disabled`. Standart usul: profilda «Pochta dasturida ochish» (`mailto:`): hech narsa uchinchi tomonga ketmaydi. Avtomatik yuborish uchun `.env.example` ga qarang (EmailJS) va talaba profilda **rozilik** berishi shart. **Cheklov:** hammasi brauzerda hisoblanadi, shuning uchun hisobot va kod soxtalashtirilishi mumkin, bu mustaqil tasdiq emas. Ishonchli tasdiq uchun server kerak.

## Interfeys tuzilishi (Minimal Education)

- **Desktop (≥1024px)**: sarlavha + doimiy chap panel (`components/layout/Sidebar.tsx`), yig‘ish holati `enc.sidebar.v1` da saqlanadi. Havolalar bitta manbadan — `components/layout/nav.ts` (`NAV_GROUPS`).
- **Planshet/telefon (<1024px)**: burger `MenuDrawer` va pastki `BottomNav`; kontent ostidagi bo‘sh joy `lg` gacha qoldiriladi.
- Panel faqat desktopda render qilinadi (`useMediaQuery`), shuning uchun DOMda takroriy havolalar yo‘q.
- Ranglar va mavzu (`index.css` tokenlari), logotip (`ShieldCheck`) o‘zgarmagan.
"# Encyclopedia-of-Cybersecurity" 
