export interface CryptoLab {
  id: string;
  title: string;
  /** Bir jumlada: nimani o‘rganamiz */
  theory: string;
  formula: string;
  /** Kalkulyator haqida halol izoh (cheklovlar) */
  note?: string;
  quiz: { q: string; options: readonly string[]; answer: number; why: string };
}

/** Variantlar ko‘rsatilganda aralashtiriladi, shuning uchun `answer` — `options` ichidagi indeks. */
export const CRYPTO_LABS: readonly CryptoLab[] = [
  {
    id: 'A1',
    title: 'Klassik shifrlar: Sezar va Vijiner',
    theory: 'Almashtirish shifrlari Z₂₆ halqasida modulli siljish orqali harflarni almashtiradi. Vijiner kabi ko‘p alifboli shifrlar chastota tahlilini qiyinlashtiradi, lekin zamonaviy standart emas: ikkalasi ham bir necha soniyada buziladi.',
    formula: 'C_i = (P_i + K_i) mod 26   |   P_i = (C_i − K_i + 26) mod 26',
    quiz: {
      q: 'Ochiq matn «ATTACK», Sezar siljishi k = 3. Shifrmatn qanday?',
      options: ['DWWDFN', 'CVVCEM', 'ZSSZBJ'],
      answer: 0,
      why: 'Har harf alifboda 3 o‘rin oldinga suriladi: A→D, T→W, C→F, K→N.',
    },
  },
  {
    id: 'A2',
    title: 'Simmetrik shifrlash: XOR oqimi',
    theory: 'Simmetrik shifrlash bitta umumiy kalitdan foydalanadi. Zamonaviy AES-GCM rejimi maxfiylik va yaxlitlikni birga beradi. Quyidagi XOR faqat g‘oyani ko‘rsatadi: qisqa kalitni takrorlash xavfsiz emas.',
    formula: 'C = P ⊕ K   ⇒   P = C ⊕ K = (P ⊕ K) ⊕ K',
    note: 'Takrorlanuvchi kalitli XOR haqiqiy shifr emas: faqat ta’lim uchun.',
    quiz: {
      q: 'Nega ECB rejimi tuzilmali ma’lumotlar uchun xavfsiz emas?',
      options: [
        'Bir xil ochiq matn bloklari bir xil shifrmatn beradi va andoza oshkor bo‘ladi',
        'U assimetrik kalitlardan foydalanadi',
        'U 4096 bitli IV talab qiladi',
      ],
      answer: 0,
      why: 'ECB har blokni mustaqil shifrlaydi, shuning uchun rasmdagi shakllar shifrmatnda ham ko‘rinib qoladi.',
    },
  },
  {
    id: 'A3',
    title: 'Xesh funksiyalar va ko‘chki effekti',
    theory: 'SHA-256 kabi xesh funksiyalar deterministik, bir tomonlama va kolliziyaga chidamli. Kirishdagi 1 belgi o‘zgarsa, chiqishdagi bitlarning taxminan yarmi o‘zgaradi.',
    formula: 'H: {0,1}* → {0,1}²⁵⁶   |   Hamming(H(m), H(m′)) ≈ 128 bit',
    quiz: {
      q: 'SHA-256 qiymatining o‘n oltilik (hex) belgilardagi uzunligi qancha?',
      options: ['32 belgi', '64 belgi (256 bit)', '128 belgi'],
      answer: 1,
      why: '256 bit / 4 bit = 64 ta hex belgi.',
    },
  },
  {
    id: 'A4',
    title: 'Modulli arifmetika va kengaytirilgan Yevklid algoritmi',
    theory: 'Ochiq kalitli kriptografiya modulli darajaga ko‘tarishga va EKUB(e, φ(n)) = 1 bo‘lganda kengaytirilgan Yevklid algoritmi bilan teskari element topishga tayanadi.',
    formula: 'a·x + b·y = gcd(a, b)   |   e·d ≡ 1 (mod φ(n))',
    quiz: {
      q: 'φ(n) = 20 moduli bo‘yicha e = 3 ning teskari elementi nechaga teng?',
      options: ['7 (3 × 7 = 21 ≡ 1 mod 20)', '13', '9'],
      answer: 0,
      why: '3 × 7 = 21 = 20 + 1, demak 3·7 ≡ 1 (mod 20).',
    },
  },
  {
    id: 'A5',
    title: 'Tub sonlar va faktorizatsiya',
    theory: 'RSA xavfsizligi tub sonni tez tekshirish (Miller–Rabin) mumkinligiga va katta n = p × q ni ko‘paytuvchilarga ajratish qiyinligiga asoslanadi. Bu yerda faqat kichik sonlar ajratiladi.',
    formula: 'n = p × q   |   φ(n) = (p − 1)(q − 1)',
    note: 'Faktorizatsiya 10¹² gacha sonlar uchun ishlaydi: haqiqiy RSA modullari yuzlab xonali.',
    quiz: {
      q: 'n = 3233 ikki tub son ko‘paytmasi va p = 61. q nechaga teng?',
      options: ['47', '53', '59'],
      answer: 1,
      why: '3233 ÷ 61 = 53, va 53 tub son.',
    },
  },
  {
    id: 'A6',
    title: 'Diffie–Hellman kalit almashinuvi',
    theory: 'Alisa va Bob ochiq p va g ni tanlab, maxfiy a va b orqali umumiy kalit K = g^(ab) mod p hosil qiladi. Tinglovchi A va B ni ko‘radi, lekin diskret logarifm masalasi uni to‘xtatadi.',
    formula: 'A = gᵃ mod p, B = gᵇ mod p  ⇒  K = Bᵃ mod p = Aᵇ mod p',
    note: 'Kichik p bilan a ni sanab topish mumkin. Haqiqiy tizimlarda p ≥ 2048 bit yoki egri chiziqlar (X25519).',
    quiz: {
      q: 'Diffie–Hellman ni passiv tinglovchidan qaysi matematik masala himoya qiladi?',
      options: ['Diskret logarifm masalasi (DLP)', 'Sayohatchi sotuvchi masalasi', 'Mantiqiy qanoatlantirilish (3-SAT)'],
      answer: 0,
      why: 'A = gᵃ mod p dan a ni topish katta p da hisoblash jihatdan imkonsiz.',
    },
  },
  {
    id: 'A7',
    title: 'To‘liq RSA: 10 bosqich (C1–C10)',
    theory: 'Tub sonlar tanlash, n moduli, Eyler funksiyasi φ(n), ochiq e va maxfiy d kalitlar, shifrlash, deshifrlash va raqamli imzo: butun RSA jarayoni bosqichma-bosqich.',
    formula: 'n=pq → φ=(p−1)(q−1) → d=e⁻¹ mod φ → c=mᵉ mod n → m=cᵈ mod n → s=hᵈ mod n',
    note: 'Faqat o‘quv: «darslik RSA» (padding yo‘q) kichik sonlar bilan. Amalda OAEP/PSS va 2048+ bit kalit kerak.',
    quiz: {
      q: 'RSA ning C10 bosqichida (raqamli imzo) xabar xeshi h qaysi kalit bilan imzolanadi?',
      options: ['Imzolovchining maxfiy kaliti (d, n)', 'Tekshiruvchining ochiq kaliti (e, n)', 'Eyler funksiyasi φ(n)'],
      answer: 0,
      why: 'Imzoni faqat maxfiy kalit egasi yaratadi; hamma ochiq kalit bilan tekshiradi.',
    },
  },
  {
    id: 'A8',
    title: 'Elliptik egri chiziqlar: Q = d·G',
    theory: 'Chekli maydon ustidagi y² ≡ x³ + ax + b (mod p) egri chiziqda nuqtalarni qo‘shish mumkin. Ochiq kalit Q = d·G skalyar ko‘paytirish bilan olinadi. ECDSA va GOST R 34.10-2012 shu amalga asoslangan.',
    formula: 'y² ≡ x³ + ax + b (mod p)   |   Q = d · G',
    note: 'Bu kalkulyator faqat Q = d·G ni hisoblaydi. Imzo yaratish/tekshirish (ECDSA, GOST) va standart egri chiziq parametrlari yo‘q.',
    quiz: {
      q: 'ECDSA da ochiq kalit nuqtasi Q maxfiy d va tayanch nuqta G dan qanday olinadi?',
      options: ['Skalyar ko‘paytirish Q = d · G', 'Modulli bo‘lish Q = G / d', 'XOR amali Q = d ⊕ G'],
      answer: 0,
      why: 'G ni d marta o‘ziga qo‘shamiz. Teskari amal (Q dan d) — ECDLP, qiyin masala.',
    },
  },
  {
    id: 'A9',
    title: 'PKI va X.509 sertifikat zanjiri',
    theory: 'PKI ochiq kalitlarni shaxsga ishonchli sertifikat markazlari (Root CA → Intermediate CA → server) imzolagan X.509 sertifikatlari orqali bog‘laydi. Brauzer zanjirni ildizgacha tekshiradi.',
    formula: 'Verify(Cert_Leaf, PK_Intermediate) ∧ Verify(Cert_Intermediate, PK_Root)',
    note: 'Quyida zanjir tuzilishining namunasi ko‘rsatiladi. Bu haqiqiy sertifikatni tekshirmaydi.',
    quiz: {
      q: 'TLS serverga CA imzolagan bekor qilish holatini to‘g‘ridan-to‘g‘ri ulanishga biriktirish imkonini nima beradi?',
      options: ['OCSP Stapling', 'ARP Broadcasting', 'ICMP Redirect'],
      answer: 0,
      why: 'OCSP stapling serverga CA javobini TLS qo‘l siqish davomida mijozga berishga imkon beradi.',
    },
  },
  {
    id: 'A10',
    title: 'Parol entropiyasi va KDF',
    theory: 'Parol mustahkamligi taxminan E = L × log₂(R) bit bilan baholanadi. Argon2id kabi KDF funksiyalari GPU orqali tanlashni keskin sekinlashtiradi.',
    formula: 'E = L × log₂(R) bit   |   Kalit = Argon2id(Parol, Tuz, Vaqt, Xotira)',
    note: 'Bu yuqori baho: «Password1!» kabi keng tarqalgan andozalar formuladan ancha oson topiladi.',
    quiz: {
      q: 'Nega har foydalanuvchi parol xeshi bilan birga noyob tuz (salt) saqlanishi kerak?',
      options: [
        'Bir xil parollar turli xesh bersin va tayyor (rainbow) jadvallar ishlamasin',
        'Ma’lumotlar bazasi hajmini kamaytirish uchun',
        'Adminlar parollarni deshifrlashi uchun',
      ],
      answer: 0,
      why: 'Tuz xeshni har foydalanuvchi uchun noyob qiladi: oldindan hisoblangan jadval foydasiz.',
    },
  },
  {
    id: 'A11',
    title: 'Steganografiya: yashirin aloqa kanallari',
    theory: 'Kriptografiya xabar mazmunini yashirsa, steganografiya xabarning mavjudligini yashiradi. Bu yerda bitlar ko‘rinmas Unicode belgilar (nol kenglikli) bilan oddiy matnga qo‘shiladi.',
    formula: 'CoverText + Embed(SecretBits) → StegoText (ko‘zga bir xil)',
    note: 'Matn nusxalanganda yoki ba’zi tizimlarda ko‘rinmas belgilar olib tashlanishi mumkin.',
    quiz: {
      q: 'Kriptografiya va steganografiya o‘rtasidagi asosiy farq nima?',
      options: [
        'Kriptografiya mazmunni chalkashtiradi; steganografiya xabar mavjudligini yashiradi',
        'Steganografiya faqat Wi-Fi routerlarda ishlatiladi',
        'Kriptografiya hech qachon matematik kalit ishlatmaydi',
      ],
      answer: 0,
      why: 'Shifrlangan xabar ko‘rinadi, lekin o‘qib bo‘lmaydi; stego-xabar esa umuman sezilmaydi.',
    },
  },
  {
    id: 'A12',
    title: 'Shifrlash studiyasi: o‘z matningizni shifrlang',
    theory: 'O‘z matningizni yozing, algoritm tanlang va shifrlab, so‘ng deshifrlab ko‘ring: Sezar, Vijiner, Atbash, Rail Fence, XOR, Base64, AES-256-GCM va RSA-OAEP. Klassik shifrlar g‘oyani ko‘rsatadi, AES va RSA esa haqiqiy zamonaviy algoritmlar.',
    formula: 'AES-GCM: kalit = PBKDF2(parol, tuz);  C = Enc(kalit, IV, P) + yaxlitlik tegi   |   RSA-OAEP: C = Enc(ochiq kalit, P), P = Dec(maxfiy kalit, C)',
    note: 'Ta’lim uchun. Haqiqiy maxfiy ma’lumotni faqat tekshirilgan dasturlar bilan himoyalang va parol yoki maxfiy kalitni yo‘qotmang: tiklashning iloji yo‘q.',
    quiz: {
      q: 'Base64 nima uchun shifrlash hisoblanmaydi?',
      options: [
        'Kalit yo‘q: har kim uni darhol asl holiga qaytara oladi',
        'U faqat raqamlar bilan ishlaydi',
        'U juda sekin ishlaydi',
      ],
      answer: 0,
      why: 'Base64 faqat ma’lumotni matn ko‘rinishiga o‘tkazadi (kodlash). Maxfiylik uchun kalit talab qiladigan algoritm, masalan AES, kerak.',
    },
  },
];

export const cryptoLabById = (id: string | undefined): CryptoLab | undefined =>
  CRYPTO_LABS.find((l) => l.id === id);

/** Profil `labs` ro‘yxatida saqlanadigan identifikator */
export const cryptoProgressId = (id: string): string => `crypto-${id}`;
