import { entries, glossary, labs } from './content';
import { codeLibrary } from './codeLibrary';
import { CRYPTO_LABS } from './cryptoLabs';
import { scenarios } from './scenarios';
import { sectionById } from './sections';
import { makeItem } from '@/lib/globalSearch';
import type { SearchItem } from '@/lib/globalSearch';

const PAGES: [string, string, string][] = [
  ['Bosh sahifa', 'Bo‘limlar va progress', '/'],
  ['OSI va TCP/IP simulyatori', 'Qatlamlar, inkapsulyatsiya, NAT, ARP, test', '/osi'],
  ['Inkapsulyatsiya simulyatori', 'OSI va TCP/IP', '/osi?tab=inkapsulyatsiya'],
  ['Paket sarlavhalari', 'Ethernet, IPv4, TCP, TLS', '/osi?tab=sarlavhalar'],
  ['Router va NAT', 'OSI va TCP/IP', '/osi?tab=nat'],
  ['ARP protokoli', 'OSI va TCP/IP', '/osi?tab=arp'],
  ['OSI testi', '10 ta savol, 70% dan yuqorisiga XP', '/osi?tab=test'],
  ['Amaliyot', 'Vaziyatli mashqlar', '/amaliyot'],
  ['Kripto laboratoriyalar', 'Kalkulyatorlar A1–A12', '/kripto'],
  ['Hodisaga javob stsenariylari', 'SOC/DFIR mashqlari', '/hodisa'],
  ['Yangiliklar', 'Saytdagi o‘zgarishlar: nima, qachon qo‘shilgan', '/yangiliklar'],
  ['Boshlang‘ich yo‘l', 'Yangi boshlovchilar uchun 6 qadam', '/boshlash'],
  ['Noldan boshlash', 'Kiberxavfsizlik nima, kasblar, nimani o‘rganish, resurslar, 12 haftalik reja', '/yol-xaritasi'],
  ['CTF arena', 'Bayroqni toping: shifr, log, tarmoq, veb vazifalari', '/ctf'],
  ['O‘quv yo‘llari', 'SOC tahlilchisi, tarmoq muhandisi, kriptograf, AppSec', '/yollar'],
  ['O‘yinlar', 'Fishing, juftlik, tezkor viktorina', '/oyin'],
  ['Fishingni top', 'O‘yin: fishing xabarlarini ajrating', '/oyin/fishing'],
  ['Juftlikni top', 'O‘yin: atama va ta’rif', '/oyin/juftlik'],
  ['Tezkor viktorina', 'O‘yin: soniyalik savollar', '/oyin/blitz'],
  ['Shifrni buz', 'O‘yin: Sezar va Vijiner shifrini oching', '/oyin/shifr'],
  ['Parol quruvchi', 'O‘yin: kuchli parol tuzing', '/oyin/parol'],
  ['Zaiflikni top', 'O‘yin: koddagi xavfli qatorni toping', '/oyin/zaiflik'],
  ['Firewall navbatchisi', 'O‘yin: paketni o‘tkazing yoki bloklang', '/oyin/firewall'],
  ['Testlar', 'Protokollar, firewall, hujumlar, OSI, kriptografiya bo‘yicha test', '/test'],
  ['Kod namunalari', 'Python, C++, Bash, PowerShell', '/kod'],
  ['Lug‘at', 'Kiberxavfsizlik atamalari', '/lugat'],
  ['Saqlangan mavzular', 'Belgilab qo‘yilgan mavzular', '/saqlangan'],
  ['Profil', 'Kirish, progress, eksport/import', '/profil'],
  ['Sertifikat', 'Yutuqlar guvohnomasi (chop etish)', '/sertifikat'],
];

export const searchIndex: SearchItem[] = [
  ...PAGES.map(([t, s, to]) => makeItem('sahifa', t, s, to)),
  ...entries.map((e) => makeItem('mavzu', e.n, `${sectionById(e.section).title} · ${e.yr}`, `/mavzu/${e.id}`, `${e.key ?? ''} ${e.ta}`)),
  ...glossary.map((g) => makeItem('atama', g.a, g.d.slice(0, 90), `/lugat?q=${encodeURIComponent(g.a)}`, g.d)),
  ...labs.map((l) => makeItem('mashq', l.t, l.scene.slice(0, 90), `/amaliyot/${l.id}`, l.scene)),
  ...CRYPTO_LABS.map((l) => makeItem('kripto', `${l.id} · ${l.title}`, l.theory.slice(0, 90), `/kripto/${l.id}`, l.theory)),
  ...scenarios.map((s) => makeItem('hodisa', s.title, s.brief.slice(0, 90), `/hodisa/${s.id}`, s.brief)),
  ...codeLibrary.map((c) => makeItem('kod', c.title, `${c.lang} · ${c.desc.slice(0, 70)}`, `/kod#${c.id}`, `${c.desc} ${c.why ?? ''}`)),
];
