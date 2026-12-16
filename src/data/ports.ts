export type PortGroup = 'Veb' | 'Pochta' | 'Masofaviy kirish' | 'Fayllar' | 'Ma’lumotlar bazasi' | 'Tarmoq xizmatlari';
export type PortRisk = 'ok' | 'care' | 'danger';

export interface PortInfo {
  port: string;
  proto: 'TCP' | 'UDP' | 'TCP/UDP';
  name: string;
  group: PortGroup;
  use: string;
  /** Xavfsizlik bo‘yicha qisqa izoh. */
  note: string;
  risk: PortRisk;
}

export const PORT_GROUPS: readonly PortGroup[] = ['Veb', 'Pochta', 'Masofaviy kirish', 'Fayllar', 'Ma’lumotlar bazasi', 'Tarmoq xizmatlari'];

export const RISK_LABEL: Record<PortRisk, string> = {
  ok: 'Odatda xavfsiz',
  care: 'Ehtiyot bo‘ling',
  danger: 'Xavfli — yopib qo‘ying',
};

/** Port diapazonlari (IANA): jami 65 536 ta port, 0–65535. */
export const PORT_RANGES = [
  { range: '0–1023', name: 'Taniqli (well-known)', desc: 'Standart xizmatlar uchun: HTTP, SSH, DNS. Server ularni ochish uchun odatda administrator huquqi kerak.' },
  { range: '1024–49151', name: 'Ro‘yxatdan o‘tgan (registered)', desc: 'Dasturlar uchun: MySQL 3306, PostgreSQL 5432, RDP 3389 va boshqalar.' },
  { range: '49152–65535', name: 'Dinamik (ephemeral)', desc: 'Brauzer yoki dastur serverga ulanganda vaqtincha oladigan chiqish portlari. Ba’zi tizimlar boshqa diapazon ishlatadi.' },
] as const;

export const PORTS: readonly PortInfo[] = [
  { port: '80', proto: 'TCP', name: 'HTTP', group: 'Veb', use: 'Shifrlanmagan veb-sahifalar.', note: 'Trafik ochiq ko‘rinadi; parol va cookie’lar o‘g‘irlanishi mumkin. Imkon qadar HTTPS’ga yo‘naltiring.', risk: 'care' },
  { port: '443', proto: 'TCP/UDP', name: 'HTTPS', group: 'Veb', use: 'Shifrlangan veb (TLS). UDP varianti HTTP/3 (QUIC) uchun.', note: 'Hozirgi standart. Sertifikat to‘g‘ri va yangi TLS versiyasi yoqilgan bo‘lsin.', risk: 'ok' },
  { port: '8080', proto: 'TCP', name: 'HTTP (muqobil)', group: 'Veb', use: 'Test serverlar, proksi va admin panellar.', note: 'Ko‘pincha unutilgan yoki himoyasiz panellar shu portda qoladi.', risk: 'care' },
  { port: '25', proto: 'TCP', name: 'SMTP', group: 'Pochta', use: 'Pochta serverlari orasida xat uzatish.', note: 'Ochiq relay spam uchun ishlatiladi. Oddiy foydalanuvchilar uchun yopiq bo‘lishi mumkin.', risk: 'care' },
  { port: '587', proto: 'TCP', name: 'SMTP (submission)', group: 'Pochta', use: 'Pochta dasturidan xat yuborish (STARTTLS bilan).', note: 'Autentifikatsiya va shifrlash majburiy bo‘lishi kerak.', risk: 'ok' },
  { port: '143', proto: 'TCP', name: 'IMAP', group: 'Pochta', use: 'Pochta qutisini serverda saqlab o‘qish.', note: 'Shifrsiz variant parolni ochiq yuboradi; 993 (IMAPS) ishlating.', risk: 'care' },
  { port: '993', proto: 'TCP', name: 'IMAPS', group: 'Pochta', use: 'TLS bilan himoyalangan IMAP.', note: 'Shifrsiz IMAP o‘rniga shuni tanlang.', risk: 'ok' },
  { port: '110', proto: 'TCP', name: 'POP3', group: 'Pochta', use: 'Xatlarni qurilmaga yuklab olish.', note: 'Shifrsiz; 995 (POP3S) xavfsizroq.', risk: 'care' },
  { port: '22', proto: 'TCP', name: 'SSH / SFTP', group: 'Masofaviy kirish', use: 'Serverni masofadan boshqarish va xavfsiz fayl uzatish.', note: 'Parol o‘rniga kalit ishlating; ochiq internetda ko‘p marta parol terib ko‘riladi (brute-force).', risk: 'ok' },
  { port: '23', proto: 'TCP', name: 'Telnet', group: 'Masofaviy kirish', use: 'Eski masofaviy terminal.', note: 'Hamma narsa, parol ham, ochiq matn bilan ketadi. Foydalanmang, SSH’ga o‘ting.', risk: 'danger' },
  { port: '3389', proto: 'TCP/UDP', name: 'RDP', group: 'Masofaviy kirish', use: 'Windows masofaviy ish stoli.', note: 'Internetga ochiq RDP — kompyuterga kirishning eng ko‘p uchraydigan yo‘llaridan biri. VPN orqasida saqlang.', risk: 'danger' },
  { port: '5900', proto: 'TCP', name: 'VNC', group: 'Masofaviy kirish', use: 'Grafik masofaviy boshqaruv.', note: 'Ko‘pincha kuchsiz parol yoki parolsiz qoladi. Tunnel yoki VPN orqali ishlating.', risk: 'danger' },
  { port: '21', proto: 'TCP', name: 'FTP', group: 'Fayllar', use: 'Fayl uzatish (boshqaruv kanali).', note: 'Login va parol ochiq yuboriladi. SFTP (22) yoki FTPS ishlating.', risk: 'danger' },
  { port: '445', proto: 'TCP', name: 'SMB', group: 'Fayllar', use: 'Windows fayl va printer almashinuvi.', note: 'Internetga hech qachon ochmang: WannaCry kabi chuvalchanglar shu port orqali tarqalgan.', risk: 'danger' },
  { port: '139', proto: 'TCP', name: 'NetBIOS', group: 'Fayllar', use: 'Eski Windows tarmoq nomlari va fayl almashinuvi.', note: 'Eskirgan; kerak bo‘lmasa o‘chiring.', risk: 'danger' },
  { port: '2049', proto: 'TCP/UDP', name: 'NFS', group: 'Fayllar', use: 'Unix/Linux tarmoq fayl tizimi.', note: 'Faqat ichki tarmoqda va aniq ruxsat ro‘yxati bilan.', risk: 'care' },
  { port: '3306', proto: 'TCP', name: 'MySQL / MariaDB', group: 'Ma’lumotlar bazasi', use: 'MySQL ma’lumotlar bazasiga ulanish.', note: 'Internetga ochiq bo‘lmasin; faqat ilova serveridan ruxsat bering.', risk: 'danger' },
  { port: '5432', proto: 'TCP', name: 'PostgreSQL', group: 'Ma’lumotlar bazasi', use: 'PostgreSQL ga ulanish.', note: 'Faqat ichki tarmoqda, kuchli parol bilan.', risk: 'danger' },
  { port: '1433', proto: 'TCP', name: 'MS SQL Server', group: 'Ma’lumotlar bazasi', use: 'Microsoft SQL Server.', note: 'Skanerlovchi botlar doim shu portni tekshiradi; tashqaridan yoping.', risk: 'danger' },
  { port: '27017', proto: 'TCP', name: 'MongoDB', group: 'Ma’lumotlar bazasi', use: 'MongoDB ga ulanish.', note: 'Autentifikatsiyasiz ochiq qolgan bazalar ommaviy sizib chiqqan.', risk: 'danger' },
  { port: '6379', proto: 'TCP', name: 'Redis', group: 'Ma’lumotlar bazasi', use: 'Redis kesh va ma’lumotlar ombori.', note: 'Standart holatda parolsiz bo‘lishi mumkin; tashqariga ochmang.', risk: 'danger' },
  { port: '53', proto: 'TCP/UDP', name: 'DNS', group: 'Tarmoq xizmatlari', use: 'Domen nomini IP-manzilga aylantirish.', note: 'Ochiq rekursiv DNS DDoS kuchaytirishda ishlatiladi. Shifrlangan variantlar: DoT (853), DoH (443).', risk: 'care' },
  { port: '67/68', proto: 'UDP', name: 'DHCP', group: 'Tarmoq xizmatlari', use: 'Qurilmaga IP-manzil avtomatik berish (67 — server, 68 — mijoz).', note: 'Soxta DHCP-server tarmoqni o‘z nazoratiga olishi mumkin (DHCP snooping yoqing).', risk: 'care' },
  { port: '123', proto: 'UDP', name: 'NTP', group: 'Tarmoq xizmatlari', use: 'Vaqtni sinxronlash.', note: 'Eski serverlar DDoS kuchaytirishda ishlatilgan; yangilab turing.', risk: 'care' },
  { port: '161', proto: 'UDP', name: 'SNMP', group: 'Tarmoq xizmatlari', use: 'Tarmoq qurilmalarini kuzatish.', note: 'Standart «public» jamoa nomi va v1/v2c xavfli; v3 ishlating.', risk: 'danger' },
  { port: '389', proto: 'TCP/UDP', name: 'LDAP', group: 'Tarmoq xizmatlari', use: 'Katalog xizmati (Active Directory).', note: 'Shifrsiz; 636 (LDAPS) afzal. Tashqariga ochmang.', risk: 'care' },
  { port: '51820', proto: 'UDP', name: 'WireGuard', group: 'Tarmoq xizmatlari', use: 'WireGuard VPN (standart port).', note: 'Zamonaviy va tez VPN. Kalitlarni himoyalang.', risk: 'ok' },
  { port: '1194', proto: 'UDP', name: 'OpenVPN', group: 'Tarmoq xizmatlari', use: 'OpenVPN (standart port).', note: 'Sertifikat va kuchli shifr sozlamalarini tekshiring.', risk: 'ok' },
  { port: '514', proto: 'UDP', name: 'Syslog', group: 'Tarmoq xizmatlari', use: 'Qurilmalar loglarini markaziy log-serverga (SIEM) yuborish.', note: 'UDP orqali loglar yo‘qolishi va soxtalashtirilishi mumkin; imkon bo‘lsa TLS orqali (odatda 6514) yuboring.', risk: 'care' },
  { port: '853', proto: 'TCP', name: 'DNS over TLS (DoT)', group: 'Tarmoq xizmatlari', use: 'Shifrlangan DNS so‘rovlari.', note: 'DNS so‘rovlarini oraliq tugunlardan yashiradi. DoH esa 443 portida ishlaydi.', risk: 'ok' },
  { port: '502', proto: 'TCP', name: 'Modbus/TCP', group: 'Tarmoq xizmatlari', use: 'Sanoat qurilmalari (PLC) bilan aloqa — OT/ICS.', note: 'Autentifikatsiya va shifrlash yo‘q. Internetga hech qachon ochmang, alohida tarmoqqa ajrating.', risk: 'danger' },
  { port: '4840', proto: 'TCP', name: 'OPC UA', group: 'Tarmoq xizmatlari', use: 'Sanoat ma’lumotlari almashinuvi (OT/ICS).', note: 'Xavfsizlik rejimi (imzo + shifrlash) yoqilgan bo‘lsagina ishonchli; «None» rejimini o‘chiring.', risk: 'care' },
  { port: '20000', proto: 'TCP/UDP', name: 'DNP3', group: 'Tarmoq xizmatlari', use: 'Elektr va suv tarmoqlari SCADA tizimlarida aloqa.', note: 'Eski variantda himoya yo‘q. Internetga ochiq bo‘lmasligi kerak, xavfsiz variant (Secure Authentication) tavsiya etiladi.', risk: 'danger' },
];
