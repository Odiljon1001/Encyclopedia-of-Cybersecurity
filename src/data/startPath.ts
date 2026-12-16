export interface StartStep {
  title: string;
  hint: string;
  entries: readonly string[];
  game?: { to: string; label: string };
}

/** Yangi boshlovchilar uchun tartiblangan yo‘l; har mavzuda "Oddiy tilda" izohi bor. */
export const START_PATH: readonly StartStep[] = [
  { title: 'Nimani himoya qilamiz?', hint: 'Kiberxavfsizlikning uch asosiy maqsadi.', entries: ['fund-cia', 'fund-authn-authz'] },
  { title: 'Xavf qayerdan keladi?', hint: 'Tahdidlar va odamni aldash usullari.', entries: ['fund-threat', 'fund-social'], game: { to: '/oyin/fishing', label: 'O‘yin: Fishingni top' } },
  { title: 'Himoya qanday quriladi?', hint: 'Qatlamli himoya va xavfni baholash.', entries: ['fund-defense', 'fund-risk', 'fund-zerotrust'] },
  { title: 'Parol va shifrlash', hint: 'Shifr nima va ikki bosqichli tasdiq.', entries: ['crypt-caesar', 'crypt-aes', 'tl-mfa'], game: { to: '/oyin/juftlik', label: 'O‘yin: Juftlikni top' } },
  { title: 'Tarmoq himoyasi', hint: 'Firewall, NAT va VPN.', entries: ['fw-stateful', 'fw-nat', 'tl-vpn'] },
  { title: 'Hodisa bo‘lsa nima qilamiz?', hint: 'Reja va zaxira nusxa.', entries: ['fund-ir', 'fund-backup'], game: { to: '/oyin/blitz', label: 'O‘yin: Tezkor viktorina' } },
];
