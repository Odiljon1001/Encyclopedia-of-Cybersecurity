import raw from './network.generated.json';

export interface TcpipLayer {
  num: number;
  name: string;
  enName: string;
  osiMap: string;
  pdu: string;
  protocols: string[];
  description: string;
}
export interface Comparison {
  criteria: string;
  osi: string;
  tcpip: string;
}
export interface EncapStep {
  step: number;
  osi: string;
  tcpip: string;
  pdu: string;
  encapTitle: string;
  encapDesc: string;
  decapTitle: string;
  decapDesc: string;
  layers: string[];
}
export interface HeaderField {
  name: string;
  value: string;
  desc: string;
}
export interface HeaderBlock {
  title: string;
  layer: string;
  fields: HeaderField[];
}
export type HeaderKey = 'ethernet' | 'ipv4' | 'tcp' | 'payload';
export interface NatHop {
  hop: number;
  title: string;
  desc: string;
  srcMac: string;
  dstMac: string;
  srcIpPort: string;
  dstIpPort: string;
  ttl: string;
  natNote: string;
}
export interface ArpStep {
  step: number;
  title: string;
  mode: string;
  desc: string;
  srcMac: string;
  dstMac: string;
  opcode: string;
  cacheState: string;
}
export interface NetQuestion {
  q: string;
  options: string[];
  answer: number;
  explanation: string;
}

interface NetworkShape {
  tcpipLayers: TcpipLayer[];
  modelComparison: Comparison[];
  encapsulationSteps: EncapStep[];
  headerDetails: Record<HeaderKey, HeaderBlock>;
  natHops: NatHop[];
  arpSteps: ArpStep[];
  quizQuestions: NetQuestion[];
}

export const network = raw as unknown as NetworkShape;

/** Sarlavha baytlari (taxminiy tasvir uchun): Ethernet 14 + IPv4 20 + TCP 20 + TLS 5 + FCS 4 */
export const HEADER_ORDER: { key: HeaderKey; label: string; bytes: number }[] = [
  { key: 'ethernet', label: 'Ethernet + FCS', bytes: 18 },
  { key: 'ipv4', label: 'IPv4', bytes: 20 },
  { key: 'tcp', label: 'TCP', bytes: 20 },
  { key: 'payload', label: 'TLS + HTTP', bytes: 5 },
];

export const ARP_SECURITY: { title: string; text: string }[] = [
  { title: 'ARP kesh', text: 'Topilgan IP → MAC juftliklari vaqtincha saqlanadi (odatda bir necha daqiqa), shunda har paket uchun qayta so‘ralmaydi.' },
  { title: 'Gratuitous ARP', text: 'Qurilma ulanganda o‘z IP-manzili uchun ARP so‘rov yuborib, tarmoqda IP to‘qnashuvi yo‘qligini tekshiradi va boshqalar keshini yangilaydi.' },
  { title: 'ARP Spoofing', text: 'ARP’da autentifikatsiya yo‘q: hujumchi soxta javob yuborib, o‘zini router deb ko‘rsatishi va trafikni o‘zi orqali o‘tkazishi (MITM) mumkin.' },
  { title: 'Himoya: DAI', text: 'Dynamic ARP Inspection (boshqariladigan switchda) ishonchsiz portlardagi ARP paketlarini DHCP snooping jadvaliga solishtirib, soxtalarini bloklaydi.' },
];

/** Protokol nomi → Protokollar bo‘limidagi mavzu (OSI qatlamlaridan tezkor havola uchun) */
export const PROTOCOL_LINKS: Record<string, string> = {
  HTTP: 'proto-http',
  HTTPS: 'proto-https',
  DNS: 'proto-dns',
  TCP: 'proto-tcp',
  UDP: 'proto-udp',
  IPv4: 'proto-ip',
  IPv6: 'proto-ip',
  ICMP: 'proto-icmp',
  ARP: 'proto-arp',
  'TLS/SSL': 'proto-tls',
  SSH: 'proto-ssh',
  FTP: 'proto-ftp',
  SMTP: 'proto-smtp',
  DHCP: 'proto-dhcp',
  IPSec: 'proto-ipsec',
  Ethernet: 'proto-ethernet',
  'Wi-Fi': 'proto-wifi',
  MAC: 'proto-mac',
};
