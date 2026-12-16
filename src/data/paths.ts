export type StepKind = 'topic' | 'lab' | 'crypto' | 'scenario' | 'game' | 'test';

export interface StepRef {
  readonly kind: StepKind;
  /** topic: mavzu ID; lab: mashq ID; crypto: A1…A12; scenario: S01…S12; game: o‘yin ID; test: modul ID (shu modul mavzularidan test) */
  readonly id: string;
}

export interface TrackModule {
  readonly id: string;
  readonly title: string;
  readonly steps: readonly StepRef[];
}

export interface Track {
  readonly id: string;
  readonly title: string;
  readonly role: string;
  readonly difficulty: 'Boshlang‘ich' | 'O‘rta' | 'Yuqori';
  readonly blurb: string;
  /** Bo‘lim ranglari (data-section) */
  readonly tone: string;
  readonly modules: readonly TrackModule[];
}

const t = (id: string): StepRef => ({ kind: 'topic', id });
const lab = (id: string): StepRef => ({ kind: 'lab', id });
const crypto = (id: string): StepRef => ({ kind: 'crypto', id });
const sc = (id: string): StepRef => ({ kind: 'scenario', id });
const game = (id: string): StepRef => ({ kind: 'game', id });
const test = (moduleId: string): StepRef => ({ kind: 'test', id: moduleId });

/** Modul testi profil `labs` ro‘yxatida shu ID bilan saqlanadi. */
export const moduleTestId = (moduleId: string): string => `mtest:${moduleId}`;

/** Bir nechta mavzu va mashqni ketma-ket yo‘lga yig‘adi; yangi ID lar tekshiruv testidan o‘tishi shart. */
export const TRACKS: readonly Track[] = [
  {
    id: 'zero',
    title: 'Noldan boshlab',
    role: 'Asosiy yo‘l: kiberxavfsizlikni tushunishdan keyingi qadamgacha',
    difficulty: 'Boshlang‘ich',
    tone: 'fund',
    blurb: 'Hech narsa bilmasangiz ham boshlang: asoslar, tarmoq, shifrlash, hujum va himoya, asboblar, qonunlar. Har modul oxirida shu modul mavzularidan test. Yakunda «Noldan boshlash» sahifasida kasb va keyingi yo‘lni tanlang. Bu Junior darajasiga poydevor, mutaxassis bo‘lish uchun amaliyot kerak.',
    modules: [
      { id: 'zero-1', title: 'Kiberxavfsizlik nima', steps: [t('fund-cia'), t('fund-threat'), t('fund-risk'), t('fund-defense'), t('fund-least'), t('fund-authn-authz'), t('fund-social'), t('fund-password-security'), t('fund-malware-types'), t('fund-digital-hygiene'), lab('lab-password'), test('zero-1')] },
      { id: 'zero-2', title: 'Tarmoq qanday ishlaydi', steps: [t('proto-nima'), t('proto-ip'), t('proto-tcp'), t('proto-udp'), t('proto-dns'), t('proto-dhcp'), t('proto-arp'), t('proto-http'), t('proto-https'), t('proto-ipv6'), t('proto-dnssec'), t('proto-vlan-8021q'), test('zero-2')] },
      { id: 'zero-3', title: 'Shifrlash asoslari', steps: [t('crypt-intro'), t('crypt-caesar'), t('crypt-aes'), t('crypt-rsa'), t('crypt-sha'), t('crypt-pw'), t('crypt-salt'), t('crypt-sign'), t('crypt-aead-gcm'), t('crypt-ecdsa-eddsa'), t('crypt-pbkdf2-hkdf'), crypto('A1'), test('zero-3')] },
      { id: 'zero-4', title: 'Hujumlar qanday bo‘ladi', steps: [t('fund-killchain'), t('fund-cve'), t('phishing-spear-phishing'), t('sql-injection'), t('xss-cross-site-scripting'), t('csrf-cross-site-request-forgery'), t('mitm-man-in-the-middle'), t('brute-force-credential-stuffing'), t('morris-worm'), t('iloveyou'), t('mirai'), t('heartbleed'), t('notpetya'), t('log4shell'), lab('lab-phishing'), game('game-phish'), test('zero-4')] },
      { id: 'zero-5', title: 'Himoya choralari', steps: [t('fw-nima'), t('fw-stateful'), t('fw-default-deny'), t('fw-segmentation'), t('fw-egress-filtering'), t('fund-zerotrust'), t('fund-backup'), t('fund-patch-management'), t('fund-encryption-states'), t('tl-mfa'), t('tl-av'), lab('lab-firewall'), test('zero-5')] },
      { id: 'zero-6', title: 'Asboblar bilan tanishuv', steps: [t('tl-kali'), t('tl-nmap'), t('tl-wireshark'), t('tl-burp'), t('tl-metasploit'), t('tl-siem'), t('fund-logging-monitoring'), t('tl-wazuh'), t('tl-edr'), sc('S01'), test('zero-6')] },
      { id: 'zero-7', title: 'Qonun, standartlar, axloq', steps: [t('std-uz'), t('fund-owasp-top10'), t('std-gdpr'), t('nist-csf-2-0'), t('iso-iec-27001-2022'), t('std-owasp'), t('std-cis'), t('std-attack'), test('zero-7')] },
      { id: 'zero-8', title: 'Hodisaga javob va jamoalar', steps: [t('fund-ir'), t('fund-teams'), t('tl-mitre-attack'), t('fund-net'), t('fund-http'), sc('S02'), test('zero-8')] },
    ],
  },
  {
    id: 'soc',
    title: 'SOC tahlilchisi',
    role: 'Monitoring va hodisalarga javob',
    difficulty: 'O‘rta',
    tone: 'tl',
    blurb: 'Hujum bosqichlarini tushuning, SIEM/EDR bilan aniqlang va hodisani tekshiring.',
    modules: [
      { id: 'soc-1', title: 'Hujum qanday ko‘rinadi', steps: [t('fund-threat'), t('fund-killchain'), t('std-attack'), t('tl-mitre-attack')] },
      { id: 'soc-2', title: 'Aniqlash va monitoring', steps: [t('tl-siem'), t('tl-wazuh'), t('tl-edr'), t('tl-ids'), t('tl-sigma'), t('tl-yara')] },
      { id: 'soc-3', title: 'Trafikni tahlil qilish', steps: [t('tl-wireshark'), t('tl-tcpdump'), t('tl-zeek')] },
      { id: 'soc-4', title: 'Hodisani tekshirish', steps: [t('fund-ir'), lab('lab-ransomware'), sc('S02'), sc('S06'), sc('S08'), sc('S09')] },
    ],
  },
  {
    id: 'network',
    title: 'Tarmoq muhandisi',
    role: 'Tarmoq va firewall',
    difficulty: 'Boshlang‘ich',
    tone: 'fw',
    blurb: 'Protokollar, manzillash, firewall qoidalari va xavfsiz kanallar.',
    modules: [
      { id: 'net-1', title: 'Tarmoq asoslari', steps: [t('proto-nima'), t('proto-ip'), t('proto-tcp'), t('proto-udp'), t('proto-dns'), t('proto-arp')] },
      { id: 'net-2', title: 'Firewall va segmentatsiya', steps: [t('fw-nima'), t('fw-stateful'), t('fw-nat'), t('fw-segmentation'), t('fw-default-deny'), lab('lab-firewall'), game('game-firewall')] },
      { id: 'net-3', title: 'Xavfsiz kanallar', steps: [t('proto-tls'), t('proto-vpn'), t('proto-ipsec'), t('wireguard-masque-vpn'), sc('S06')] },
    ],
  },
  {
    id: 'crypto',
    title: 'Kriptograf',
    role: 'Shifrlash va kalitlar',
    difficulty: 'O‘rta',
    tone: 'crypt',
    blurb: 'Klassik shifrlardan RSA, imzo va post-kvant kriptografiyagacha.',
    modules: [
      { id: 'cr-1', title: 'Simmetrik shifrlash', steps: [t('crypt-intro'), t('crypt-caesar'), crypto('A1'), t('crypt-aes'), t('crypt-modes'), crypto('A2')] },
      { id: 'cr-2', title: 'Xesh va parollar', steps: [t('crypt-sha'), t('crypt-salt'), crypto('A3'), t('crypt-pw'), crypto('A10')] },
      { id: 'cr-3', title: 'Ochiq kalitli kriptografiya', steps: [t('crypt-rsa'), t('crypt-dh'), crypto('A6'), crypto('A7'), t('crypt-sign'), t('crypt-pki'), crypto('A9'), t('crypt-tls')] },
      { id: 'cr-4', title: 'Kelajak: post-kvant', steps: [t('crypt-pqc'), t('nist-pqc-fips-203-204-205')] },
    ],
  },
  {
    id: 'appsec',
    title: 'Veb-ilova xavfsizligi',
    role: 'Dasturchi va AppSec',
    difficulty: 'O‘rta',
    tone: 'atk',
    blurb: 'Veb zaifliklar, ularni topish vositalari va real hodisalar.',
    modules: [
      { id: 'app-1', title: 'Veb va zaifliklar asoslari', steps: [t('proto-http'), t('proto-https'), t('fund-cve'), t('std-owasp')] },
      { id: 'app-2', title: 'Mashhur hujumlar va vositalar', steps: [t('log4shell'), t('heartbleed'), t('spring4shell'), t('tl-burp'), t('tl-zap'), t('tl-sqlmap')] },
      { id: 'app-3', title: 'Amaliyot', steps: [lab('lab-sqli'), game('game-vuln'), sc('S01'), sc('S05'), sc('S07'), sc('S11')] },
      { id: 'app-4', title: 'API va sun’iy intellekt', steps: [t('owasp-api-llm-top10'), t('prompt-injection-llm'), sc('S12')] },
    ],
  },
];

/** Barcha modul testlari ID lari (profilga yoziladigan identifikatorlar). */
export const MODULE_TEST_IDS: readonly string[] = TRACKS.flatMap((tr) => tr.modules.filter((m) => m.steps.some((x) => x.kind === 'test')).map((m) => moduleTestId(m.id)));
