const NETWORK_DATA = {
  osiLayers: [
    {
      num: 7,
      name: "Amaliy pog'ona",
      enName: "Application Layer",
      pdu: "Data (Ma'lumot)",
      tcpipNum: 4,
      tcpipName: "4. Amaliy (Application)",
      protocols: ["HTTP", "HTTPS", "DNS", "FTP", "SMTP", "SSH", "DHCP"],
      devices: ["Foydalanuvchi dasturlari", "L7 Firewall / WAF"],
      description: "Foydalanuvchi dasturlari (brauzerlar, elektron pochta mijozlari) bilan bevosita ishlaydigan tarmoq xizmatlarini taqdim etadi."
    },
    {
      num: 6,
      name: "Taqdimot pog'onasi",
      enName: "Presentation Layer",
      pdu: "Data (Ma'lumot)",
      tcpipNum: 4,
      tcpipName: "4. Amaliy (Application)",
      protocols: ["TLS/SSL", "UTF-8", "ASCII", "JPEG", "MPEG", "GZIP"],
      devices: ["Shifrlash va kodlash modullari"],
      description: "Ma'lumotlarni tushunarli formatga keltiradi — kodlash (UTF-8), siqish (compression) hamda xavfsizlik uchun shifrlash/deshifrlash (TLS/SSL) vazifalarini bajaradi."
    },
    {
      num: 5,
      name: "Seans pog'onasi",
      enName: "Session Layer",
      pdu: "Data (Ma'lumot)",
      tcpipNum: 4,
      tcpipName: "4. Amaliy (Application)",
      protocols: ["NetBIOS", "RPC", "PPTP", "SAP"],
      devices: ["Sessiya boshqaruvchilari"],
      description: "Ikki qurilma o'rtasidagi aloqa seansini ochish, boshqarish, uzilib qolganda qayta sinxronlashtirish va yakunlashni ta'minlaydi."
    },
    {
      num: 4,
      name: "Transport pog'onasi",
      enName: "Transport Layer",
      pdu: "Segment / Datagramma",
      tcpipNum: 3,
      tcpipName: "3. Transport (Transport)",
      protocols: ["TCP", "UDP"],
      devices: ["Load Balancer", "Stateful Firewall"],
      description: "Ma'lumotlarni bo'laklarga (segmentlarga) ajratadi, port raqamlari orqali kerakli dasturga yo'naltiradi va yetkazib berish ishonchliligini nazorat qiladi (TCP — kafolatlangan; UDP — tezkor)."
    },
    {
      num: 3,
      name: "Tarmoq pog'onasi",
      enName: "Network Layer",
      pdu: "Paket (Packet)",
      tcpipNum: 2,
      tcpipName: "2. Internet (Internet)",
      protocols: ["IPv4", "IPv6", "ICMP", "IPSec", "IGMP"],
      devices: ["Router (Marshrutizator)", "L3 Switch"],
      description: "Qurilmalarga mantiqiy manzil (IP-manzil) beradi va paketlarni tarmoqlararo eng optimal yo'nalish bo'yicha marshrutlaydi (Routing)."
    },
    {
      num: 2,
      name: "Kanal pog'onasi",
      enName: "Data Link Layer",
      pdu: "Kadr (Frame)",
      tcpipNum: 1,
      tcpipName: "1. Tarmoqqa kirish (Network Access)",
      protocols: ["Ethernet (802.3)", "Wi-Fi (802.11)", "ARP", "MAC", "VLAN (802.1Q)"],
      devices: ["Switch (Kommutator)", "Bridge", "Access Point"],
      description: "Fizik manzillash (MAC-manzil) asosida lokal tarmoq (LAN) ichida ma'lumotlarni kadrlarga (Frame) o'rab uzatadi va uzatishdagi xatoliklarni (FCS/CRC) tekshiradi."
    },
    {
      num: 1,
      name: "Fizik pog'ona",
      enName: "Physical Layer",
      pdu: "Bit (0 va 1)",
      tcpipNum: 1,
      tcpipName: "1. Tarmoqqa kirish (Network Access)",
      protocols: ["UTP/STP (Mis kabel)", "Optik tola", "Radioto'lqinlar", "DSL"],
      devices: ["Hub", "Repeater", "Tarmoq kabeli", "NIC (Fizik interfeys)"],
      description: "Ma'lumotlarni bitlar (0 va 1) ko'rinishida elektr impulslari, yorug'lik signallari yoki radioto'lqinlar orqali fizik aloqa muhitida uzatadi."
    }
  ],

  tcpipLayers: [
    {
      num: 4,
      name: "Amaliy pog'ona",
      enName: "Application Layer",
      osiMap: "OSI 7, 6, 5-pog'onalar (Amaliy, Taqdimot, Seans)",
      pdu: "Data (Ma'lumot)",
      protocols: ["HTTP/HTTPS", "DNS", "SMTP", "FTP", "SSH", "TLS/SSL"],
      description: "OSI modelining yuqori uchta pog'onasi vazifalarini o'zida birlashtiradi. Dasturlar o'rtasidagi muloqot, ma'lumotlarni kodlash, shifrlash va seansni boshqarish bevosita protokollar zimmasiga yuklanadi."
    },
    {
      num: 3,
      name: "Transport pog'onasi",
      enName: "Transport Layer",
      osiMap: "OSI 4-pog'ona (Transport)",
      pdu: "Segment / Datagramma",
      protocols: ["TCP", "UDP"],
      description: "Jo'natuvchi va qabul qiluvchi xostlar o'rtasida mantiqiy kanal yaratib, port raqamlari va oqim nazorati orqali ma'lumot uzatishni boshqaradi."
    },
    {
      num: 2,
      name: "Internet pog'onasi",
      enName: "Internet Layer",
      osiMap: "OSI 3-pog'ona (Tarmoq)",
      pdu: "Paket (Packet)",
      protocols: ["IPv4", "IPv6", "ICMP", "IPSec"],
      description: "Paketlarga manba va manzil IP-manzillarini biriktirib, ularni turli tarmoqlar osha manzilga marshrutlashni ta'minlaydi."
    },
    {
      num: 1,
      name: "Tarmoqqa kirish pog'onasi",
      enName: "Network Access / Link Layer",
      osiMap: "OSI 2, 1-pog'onalar (Kanal va Fizik)",
      pdu: "Kadr (Frame) / Bit",
      protocols: ["Ethernet", "Wi-Fi", "ARP", "MAC"],
      description: "IP-paketlarni lokal tarmoq muhitiga mos kadrlar va bitlarga aylantirib, apparat darajasida uzatishga javob beradi."
    }
  ],

  modelComparison: [
    { criteria: "Pog'onalar soni", osi: "7 ta pog'ona", tcpip: "4 ta pog'ona (ba'zi manbalarda 5 ta)" },
    { criteria: "Maqsadi va tabiati", osi: "Nazariy etalon (referens) model", tcpip: "Amaliyotda qo'llaniladigan protokollar to'plami" },
    { criteria: "Yaratilish yondashuvi", osi: "Avval model ishlab chiqilgan, keyin protokollar moslashtirilgan", tcpip: "Avval protokollar yaratilgan, keyin modelga umumlashtirilgan" },
    { criteria: "Protokolga bog'liqligi", osi: "Protokollardan mustaqil (universal)", tcpip: "Bevosita TCP/IP protokollariga asoslangan" },
    { criteria: "Seans va Taqdimot", osi: "Alohida mustaqil pog'onalar sifatida ajratilgan", tcpip: "Amaliy (Application) pog'ona tarkibiga kiritilgan" }
  ],

  encapsulationSteps: [
    {
      step: 1,
      osi: "7–5. Amaliy, Taqdimot, Seans",
      tcpip: "4. Amaliy (Application)",
      pdu: "Data (Ma'lumot)",
      encapTitle: "Ma'lumotni tayyorlash va shifrlash",
      encapDesc: "Brauzer HTTP GET so'rovini yaratadi. Ma'lumot UTF-8 formatida kodlanadi, TLS/SSL orqali shifrlanadi va seans identifikatori biriktiriladi.",
      decapTitle: "Ma'lumotni deshifrlash va dasturga uzatish",
      decapDesc: "Seans tekshiriladi, TLS shifri ochiladi, ma'lumot dekodlanadi va brauzer oynasida veb-sahifa sifatida ko'rsatiladi.",
      layers: ["TLS + HTTP Data"]
    },
    {
      step: 2,
      osi: "4. Transport (Transport)",
      tcpip: "3. Transport (Transport)",
      pdu: "Segment (TCP) / Datagramma (UDP)",
      encapTitle: "Segmentatsiya va Portlarni biriktirish",
      encapDesc: "Ma'lumot bo'laklarga ajratiladi va oldiga TCP sarlavhasi (Source Port: 54321, Dest Port: 443, Sequence Number) qo'shiladi.",
      decapTitle: "Segmentlarni yig'ish va portni aniqlash",
      decapDesc: "TCP sarlavhadagi tartib raqamlari bo'yicha segmentlar birlashtiriladi, sarlavha olinadi va 443-portdagi veb-server dasturiga uzatiladi.",
      layers: ["TCP Header", "TLS + HTTP Data"]
    },
    {
      step: 3,
      osi: "3. Tarmoq (Network)",
      tcpip: "2. Internet (Internet)",
      pdu: "Paket (Packet)",
      encapTitle: "Mantiqiy manzillash (IP Header)",
      encapDesc: "Segment oldiga IPv4 sarlavhasi (Source IP: 192.168.1.10, Dest IP: 93.184.216.34, TTL: 64, Protocol: 6) biriktiriladi.",
      decapTitle: "IP-manzilni tekshirish",
      decapDesc: "Qurilma Destination IP o'ziga tegishli ekanini tasdiqlaydi, IP sarlavhani yechib oladi va ichidagi segmentni Transport pog'onaga uzatadi.",
      layers: ["IPv4 Header", "TCP Header", "TLS + HTTP Data"]
    },
    {
      step: 4,
      osi: "2. Kanal (Data Link)",
      tcpip: "1. Tarmoqqa kirish (Network Access)",
      pdu: "Kadr (Frame)",
      encapTitle: "Fizik manzillash va FCS nazorat kodi",
      encapDesc: "Paket boshiga Ethernet sarlavhasi (Source MAC, Dest MAC, EtherType: 0x0800), oxiriga esa FCS (CRC-32) yakuniy qismi qo'shiladi.",
      decapTitle: "MAC-manzil va CRC-32 xatolik tekshiruvi",
      decapDesc: "Destination MAC mosligi va FCS nazorat yig'indisi tekshiriladi. Xatolik bo'lmasa, kadr sarlavhasi va yakuni olib tashlanadi.",
      layers: ["Ethernet Header", "IPv4 Header", "TCP Header", "TLS + HTTP Data", "FCS Trailer"]
    },
    {
      step: 5,
      osi: "1. Fizik (Physical)",
      tcpip: "1. Tarmoqqa kirish (Network Access)",
      pdu: "Bit (0 va 1)",
      encapTitle: "Signallarga aylantirib uzatish",
      encapDesc: "Yangi sarlavha qo'shilmaydi. Kadr 0 va 1 bitlar oqimiga o'girilib, mis kabel (elektr), optik tola (yorug'lik) yoki Wi-Fi (radioto'lqin) orqali uzatiladi.",
      decapTitle: "Fizik signallarni bitlarga o'girish",
      decapDesc: "Tarmoq kartasi (NIC) kiruvchi signallarni qayta 0 va 1 bitlarga aylantiradi va kadrni yig'ish uchun Kanal pog'onasiga uzatadi.",
      layers: ["01011001 11001010 00110111 ... (Fizik signal)"]
    }
  ],

  headerDetails: {
    ethernet: {
      title: "Ethernet II Sarlavhasi (14 bayt) + FCS (4 bayt)",
      layer: "OSI: 2-pog'ona (Kanal) | TCP/IP: 1-pog'ona (Tarmoqqa kirish)",
      fields: [
        { name: "Destination MAC (6 bayt)", value: "DD:EE:FF:44:55:66", desc: "Uy routeringizning (Default Gateway) fizik manzili. Server boshqa tarmoqda bo'lgani uchun paket avval shlyuzga yuboriladi." },
        { name: "Source MAC (6 bayt)", value: "AA:BB:CC:11:22:33", desc: "Sizning kompyuteringiz tarmoq kartasining (NIC) fizik manzili." },
        { name: "EtherType (2 bayt)", value: "0x0800", desc: "Kadr ichida IPv4 paketi borligini bildiradi (IPv6 uchun 0x86DD, ARP uchun 0x0806)." },
        { name: "FCS — Frame Check Sequence (4 bayt)", value: "CRC-32 Checksum", desc: "Kadr oxiriga qo'shiladigan yakuniy qism (Trailer). Uzatish paytida bitlar buzilmaganini tekshiradi." }
      ]
    },
    ipv4: {
      title: "IPv4 Sarlavhasi (20 bayt)",
      layer: "OSI: 3-pog'ona (Tarmoq) | TCP/IP: 2-pog'ona (Internet)",
      fields: [
        { name: "Version (4 bit)", value: "4", desc: "IP protokol versiyasi (IPv4)." },
        { name: "IHL — Header Length (4 bit)", value: "5 (20 bayt)", desc: "IP sarlavha uzunligi: 5 × 4 bayt = 20 bayt." },
        { name: "Total Length (16 bit)", value: "512 bayt", desc: "IP sarlavha + TCP sarlavha + shifrlangan ma'lumotning umumiy hajmi." },
        { name: "TTL — Time to Live (8 bit)", value: "64", desc: "Paket o'tishi mumkin bo'lgan maksimal routerlar soni. Har bir routerda 1 taga kamayadi." },
        { name: "Protocol (8 bit)", value: "6 (TCP)", desc: "Ichki qatlamda TCP protokoli joylashganini bildiradi (UDP = 17, ICMP = 1)." },
        { name: "Header Checksum (16 bit)", value: "0xB861", desc: "Faqat IP sarlavhaning o'zida xatolik yo'qligini tekshiruvchi nazorat kodi." },
        { name: "Source IP Address (32 bit)", value: "192.168.1.10", desc: "Jo'natuvchi kompyuterning lokal (xususiy) IPv4 manzili." },
        { name: "Destination IP Address (32 bit)", value: "93.184.216.34", desc: "example.uz veb-serverining global (ommaviy) IPv4 manzili." }
      ]
    },
    tcp: {
      title: "TCP Sarlavhasi (20 bayt)",
      layer: "OSI: 4-pog'ona (Transport) | TCP/IP: 3-pog'ona (Transport)",
      fields: [
        { name: "Source Port (16 bit)", value: "54321", desc: "Operatsion tizim aynan shu brauzer oynasi uchun ajratgan vaqtinchalik (ephemeral) port." },
        { name: "Destination Port (16 bit)", value: "443 (HTTPS)", desc: "Veb-serverdagi HTTPS xizmatining standart port raqami." },
        { name: "Sequence Number (32 bit)", value: "1001", desc: "Segmentlar to'g'ri ketma-ketlikda yig'ilishi uchun bayt tartib raqami." },
        { name: "Acknowledgment Number (32 bit)", value: "5001", desc: "Serverdan oxirgi qabul qilingan baytdan keyingi kutilayotgan tasdiq raqami." },
        { name: "Flags (9 bit)", value: "PSH, ACK", desc: "ACK — ulanish faolligini tasdiqlaydi; PSH — ma'lumotni buferda ushlamay darhol dasturga uzatishni buyuradi." },
        { name: "Window Size (16 bit)", value: "65535 bayt", desc: "Oqim nazorati (Flow Control): qurilma bir vaqtda qabul qila oladigan bufer hajmi." },
        { name: "Checksum (16 bit)", value: "0x4F2A", desc: "TCP sarlavha va ma'lumot yaxlitligini tekshiruvchi nazorat yig'indisi." }
      ]
    },
    payload: {
      title: "TLS Record Header (5 bayt) + Shifrlangan HTTP So'rov",
      layer: "OSI: 7–5-pog'onalar | TCP/IP: 4-pog'ona (Amaliy)",
      fields: [
        { name: "TLS Content Type (1 bayt)", value: "23 (Application Data)", desc: "Ichida shifrlangan amaliy dastur (HTTP) ma'lumoti borligini bildiradi." },
        { name: "TLS Version (2 bayt)", value: "0x0303 (TLS 1.2/1.3)", desc: "Xavfsiz ulanish protokoli versiya identifikatori." },
        { name: "TLS Length (2 bayt)", value: "467 bayt", desc: "Shifrlangan foydali yuklama (ciphertext) uzunligi." },
        { name: "HTTP So'rov (Shifrlanishdan oldin)", value: "GET /index.html HTTP/1.1 | Host: example.uz", desc: "Brauzer tomonidan shakllantirilgan asl veb-sahifa so'rovi." }
      ]
    }
  },

  natHops: [
    {
      hop: 1,
      title: "1-bosqich: Kompyuter → Uy routeri (LAN)",
      desc: "Kompyuter server boshqa tarmoqda ekanini ko'rib, kadrni Default Gateway (uy routeri) MAC-manziliga yuboradi. Xususiy IP (192.168.1.10) hali o'zgarmagan.",
      srcMac: "AA:BB:CC:11:22:33 (Kompyuter)",
      dstMac: "DD:EE:FF:44:55:66 (Uy routeri LAN)",
      srcIpPort: "192.168.1.10 : 54321",
      dstIpPort: "93.184.216.34 : 443",
      ttl: "64",
      natNote: "Hali NAT amalga oshirilmadi (lokal tarmoq ichida)."
    },
    {
      hop: 2,
      title: "2-bosqich: Uy routeri ichida NAT / PAT tarjimasi → ISP routeri",
      desc: "Uy routeri xususiy IP-manzilni o'zining tashqi ommaviy IP-manziliga (84.54.70.25) va yangi portga (61000) almashtiradi, NAT jadvaliga yozadi hamda mutlaqo yangi Ethernet kadri yaratadi.",
      srcMac: "11:22:33:AA:BB:CC (Uy routeri WAN)",
      dstMac: "44:55:66:DD:EE:FF (ISP routeri)",
      srcIpPort: "84.54.70.25 : 61000 (NAT)",
      dstIpPort: "93.184.216.34 : 443",
      ttl: "63 (-1)",
      natNote: "NAT jadvali: 192.168.1.10:54321  ↔  84.54.70.25:61000"
    },
    {
      hop: 3,
      title: "3-bosqich: Oxirgi magistral router → Veb-server (example.uz)",
      desc: "Magistral routerlarda IP-manzillar umuman o'zgarmaydi, faqat TTL kamayadi. Har bir router eski Ethernet sarlavhani olib, keyingi router MAC-manzilini qo'yadi.",
      srcMac: "77:88:99:11:22:33 (Oxirgi router)",
      dstMac: "99:88:77:66:55:44 (Veb-server)",
      srcIpPort: "84.54.70.25 : 61000",
      dstIpPort: "93.184.216.34 : 443",
      ttl: "54",
      natNote: "Server javobni 84.54.70.25:61000 ga qaytaradi, uy routeri uni NAT jadvali orqali 192.168.1.10:54321 ga uzatadi."
    }
  ],

  arpSteps: [
    {
      step: 1,
      title: "1-bosqich: Marshrut va ARP Keshni tekshirish",
      mode: "Lokal tekshiruv (Cache Miss)",
      desc: "Kompyuter (192.168.1.10) paketni Default Gateway (192.168.1.1) ga yuborishi kerak. ARP kesh jadvalini tekshiradi, lekin 192.168.1.1 ning MAC-manzili topilmaydi. Asosiy HTTPS paketi buferda kutib turadi.",
      srcMac: "AA:BB:CC:11:22:33",
      dstMac: "Kutilmoqda...",
      opcode: "—",
      cacheState: "192.168.1.1 → [Topilmadi]"
    },
    {
      step: 2,
      title: "2-bosqich: ARP Request (Broadcast — barchaga so'rov)",
      mode: "Broadcast (FF:FF:FF:FF:FF:FF)",
      desc: "Kompyuter switch orqali tarmoqdagi barcha qurilmalarga: 'Kimda 192.168.1.1 IP-manzili bor? MAC-manzilingizni ayting' deb ARP Request (EtherType: 0x0806, Opcode: 1) yuboradi. Smartfon (192.168.1.15) uni rad etadi.",
      srcMac: "AA:BB:CC:11:22:33",
      dstMac: "FF:FF:FF:FF:FF:FF (Broadcast)",
      opcode: "1 (ARP Request)",
      cacheState: "Router o'z keshiga 192.168.1.10 → AA:BB:CC:11:22:33 ni yozib oladi"
    },
    {
      step: 3,
      title: "3-bosqich: ARP Reply (Unicast — manzilli javob)",
      mode: "Unicast (Faqat so'rovchiga)",
      desc: "Uy routeri (192.168.1.1) Target IP o'ziga mos kelishini ko'rib, to'g'ridan-to'g'ri kompyuterning MAC-manziliga ARP Reply (Opcode: 2) javobini yuboradi.",
      srcMac: "DD:EE:FF:44:55:66 (Router)",
      dstMac: "AA:BB:CC:11:22:33 (Kompyuter)",
      opcode: "2 (ARP Reply)",
      cacheState: "Javob muvaffaqiyatli qabul qilindi"
    },
    {
      step: 4,
      title: "4-bosqich: ARP Keshni yangilash va HTTPS paketni yuborish",
      mode: "Cache Updated & Forwarding",
      desc: "Kompyuter 192.168.1.1 → DD:EE:FF:44:55:66 juftligini ARP keshiga saqlaydi (TTL ~2-20 daqiqa) va buferda kutib turgan HTTPS paketini routerga uzatadi.",
      srcMac: "AA:BB:CC:11:22:33",
      dstMac: "DD:EE:FF:44:55:66",
      opcode: "Ma'lumot uzatilmoqda",
      cacheState: "192.168.1.1 → DD:EE:FF:44:55:66 (Dynamic)"
    }
  ],

  quizQuestions: [
    {
      q: "OSI modelining qaysi uchta pog'onasi TCP/IP modelida bitta 'Amaliy (Application)' pog'onaga birlashtirilgan?",
      options: [
        "Amaliy, Taqdimot va Seans (7, 6, 5)",
        "Transport, Tarmoq va Kanal (4, 3, 2)",
        "Taqdimot, Seans va Transport (6, 5, 4)",
        "Tarmoq, Kanal va Fizik (3, 2, 1)"
      ],
      answer: 0,
      explanation: "TCP/IP modelining 4-pog'onasi (Application) OSI modelining 7 (Application), 6 (Presentation) va 5 (Session) pog'onalari vazifalarini birlashtiradi."
    },
    {
      q: "Tarmoq pog'onasida (OSI 3 / TCP/IP 2) shakllanadigan ma'lumot birligi (PDU) nima deb ataladi?",
      options: ["Segment", "Kadr (Frame)", "Paket (Packet)", "Bit"],
      answer: 2,
      explanation: "Transport pog'onasida Segment/Datagramma, Tarmoq/Internet pog'onasida Paket (Packet), Kanal pog'onasida esa Kadr (Frame) shakllanadi."
    },
    {
      q: "Inkapsulyatsiya jarayonida ma'lumotning oxiriga (Trailer) qo'shiladigan FCS (CRC-32) maydoni qaysi pog'onada biriktiriladi?",
      options: ["Transport pog'onasi", "Tarmoq pog'onasi", "Kanal (Data Link) pog'onasi", "Seans pog'onasi"],
      answer: 2,
      explanation: "Kanal (Data Link) pog'onasi kadr boshiga Ethernet sarlavhasini, oxiriga esa xatoliklarni tekshiruvchi FCS (Frame Check Sequence) yakuniy qismini qo'shadi."
    },
    {
      q: "Kompyuter boshqa tarmoqdagi veb-serverga (93.184.216.34) paket yuborayotganda, Ethernet sarlavhasidagi 'Destination MAC' maydoniga qaysi qurilmaning MAC-manzili yoziladi?",
      options: [
        "Veb-serverning MAC-manzili",
        "Uy/ofis routerining (Default Gateway) MAC-manzili",
        "Broadcast manzil (FF:FF:FF:FF:FF:FF)",
        "DNS serverning MAC-manzili"
      ],
      answer: 1,
      explanation: "MAC-manzil faqat lokal tarmoq ichida ishlaydi. Manzil boshqa tarmoqda bo'lsa, kadr avval Default Gateway (router) MAC-manziliga yuboriladi."
    },
    {
      q: "Paket uy routeridan o'tib global Internetga chiqayotganda qaysi texnologiya xususiy IP-manzilni (192.168.1.10) ommaviy IP-manzilga (84.54.70.25) almashtiradi?",
      options: ["ARP", "DNS", "NAT / PAT", "DHCP"],
      answer: 2,
      explanation: "NAT/PAT (Network/Port Address Translation) xususiy (Private) IP va portni routerning tashqi ommaviy (Public) IP va portiga tarjima qiladi."
    },
    {
      q: "Oddiy (NAT ishlamaydigan) magistral routerlardan paket o'tayotganda nima o'zgaradi?",
      options: [
        "Source IP va Destination IP yangilanadi",
        "Source MAC, Destination MAC yangilanadi va TTL 1 taga kamayadi",
        "TCP port raqamlari o'zgaradi",
        "Hech narsa o'zgarmaydi"
      ],
      answer: 1,
      explanation: "Har bir routerda Ethernet kadr qayta yaratiladi (MAC-manzillar yangilanadi) va cheksiz aylanishning oldini olish uchun TTL 1 taga kamayadi. IP-manzillar o'zgarmaydi."
    },
    {
      q: "ARP Request xabari tarmoq bo'ylab qanday usulda yuboriladi?",
      options: [
        "Unicast (bitta qurilmaga)",
        "Broadcast (FF:FF:FF:FF:FF:FF — barcha qurilmalarga)",
        "Multicast (faqat routerlarga)",
        "Anycast"
      ],
      answer: 1,
      explanation: "ARP Request barcha qurilmalarga Broadcast (FF:FF:FF:FF:FF:FF) orqali yuboriladi, ARP Reply esa Unicast orqali qaytariladi."
    },
    {
      q: "Ethernet II sarlavhasida kadr ichida IPv4 paketi borligini ko'rsatuvchi EtherType qiymati qaysi?",
      options: ["0x0806", "0x86DD", "0x0800", "0x0001"],
      answer: 2,
      explanation: "0x0800 — IPv4, 0x0806 — ARP, 0x86DD — IPv6 protokolini bildiradi."
    },
    {
      q: "IPv4 sarlavhasidagi 'Protocol: 6' qiymati paket ichida qaysi transport protokoli borligini anglatadi?",
      options: ["UDP", "ICMP", "TCP", "ARP"],
      answer: 2,
      explanation: "IPv4 sarlavhasida 6 — TCP, 17 — UDP, 1 — ICMP protokolini bildiradi."
    },
    {
      q: "Korporativ tarmoqlarda ARP Spoofing (ARP Poisoning) hujumidan himoyalanish uchun switchlarda qaysi funksiya yoqiladi?",
      options: [
        "Dynamic ARP Inspection (DAI)",
        "Port Forwarding",
        "Split Horizon",
        "Gratuitous ARP"
      ],
      answer: 0,
      explanation: "Dynamic ARP Inspection (DAI) ishonchsiz portlardan kelayotgan soxta ARP Reply paketlarini tekshiradi va bloklaydi."
    }
  ]
};
