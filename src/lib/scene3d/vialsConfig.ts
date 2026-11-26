export interface VialConfig {
  id: string;
  code: string;
  title: string;
  shortLabel: string;
  subtitle: string;
  headline: string;
  description: string;
  bgHex: string;
  accentHex: string;
  liquidHex: string;
  glassTint: string;
  specs: string[];
  whatsappPrompt: string;
}

export const VIALS_CONFIG: VialConfig[] = [
  {
    id: "dermokozmetik",
    code: "01",
    title: "DERMOKOZMETİK",
    shortLabel: "Dermokozmetik",
    subtitle: "Klinik Cilt Bariyeri Danışmanlığı",
    headline: "Ankara iklimine göre kurgulanan bilinçli cilt rutini.",
    description:
      "Seramid, hyaluronik asit, niasinamid ve UV filtrelerini cilt bariyerinizin ihtiyacına göre analiz ediyor; reçeteli tedavilerle uyumlu sade bir bakım planı oluşturuyoruz.",
    bgHex: "#061410",
    accentHex: "#C6A769",
    liquidHex: "#10B981",
    glassTint: "#0D4A36",
    specs: [
      "Karasal iklime uygun bariyer onarım rehberliği",
      "Aktif içerik çakışması ve pH dengesi kontrolü",
      "Dört mevsim mineral & hibrit UV koruma seçimi",
    ],
    whatsappPrompt:
      "Merhaba Hayal Eczanesi, dermokozmetik ve cilt bariyeri danışmanlığı hakkında bilgi almak istiyorum.",
  },
  {
    id: "anne-bebek",
    code: "02",
    title: "ANNE & BEBEK",
    shortLabel: "Anne & Bebek",
    subtitle: "Hassas Dönemler İçin Nazik Özen",
    headline: "Gebelikten yenidoğana, kısa ve güvenli içerik listeleri.",
    description:
      "Bebeğinizin hassas asit mantosunu yormayan parfümsüz bakım rutinleri, pişik bariyer koruması ve emzirme dönemi destekleri hakkında yüz yüze eczacı rehberliği.",
    bgHex: "#160F0B",
    accentHex: "#E8C39E",
    liquidHex: "#F59E0B",
    glassTint: "#7C3E12",
    specs: [
      "Parfüm ve sert sülfattan arındırılmış bakım seçimi",
      "Yenidoğan banyo, nem kilidi ve pişik koruması",
      "Gebelik ve emzirme dönemine özel içerik güvenliği",
    ],
    whatsappPrompt:
      "Merhaba Hayal Eczanesi, anne ve bebek bakımı hakkında eczacınıza danışmak istiyorum.",
  },
  {
    id: "majistral",
    code: "03",
    title: "MAJİSTRAL",
    shortLabel: "Majistral",
    subtitle: "Laboratuvar Hassasiyetinde Hazırlık",
    headline: "Hekiminizin kişiye özel reçeteleri için titiz formülasyon.",
    description:
      "Dermatoloji ve uzman hekim reçetelerine göre hazırlanan majistral formüllerde miligram hassasiyeti, doğru saklama koşulları ve uygulamalı kullanım eğitimi.",
    bgHex: "#07101C",
    accentHex: "#7DD3FC",
    liquidHex: "#38BDF8",
    glassTint: "#12345B",
    specs: [
      "Uzman reçetelerine birebir laboratuvar hazırlığı",
      "İlaç-besin etkileşimi ve kullanım saati planı",
      "Soğuk zincir ve stabilite koruma bilgilendirmesi",
    ],
    whatsappPrompt:
      "Merhaba Hayal Eczanesi, majistral reçete hazırlığı ve ilaç danışmanlığı hakkında bilgi almak istiyorum.",
  },
  {
    id: "fitoterapi",
    code: "04",
    title: "FİTOTERAPİ",
    shortLabel: "Fitoterapi",
    subtitle: "Botanik & Biyoyararlanım Bilinci",
    headline: "Rastgele takviye değil, emilim ve etkileşim mühendisliği.",
    description:
      "Vitamin, mineral, omega-3 ve standardize bitkisel ekstrelerin düzenli kullandığınız ilaçlarla uyumunu değerlendirerek gün içindeki en doğru zamanlamayı kurguluyoruz.",
    bgHex: "#08170F",
    accentHex: "#86EFAC",
    liquidHex: "#34D399",
    glassTint: "#165031",
    specs: [
      "Düzenli ilaçlarla bitkisel etkileşim taraması",
      "Magnezyum, demir ve D vitamini emilim zamanlaması",
      "Standardize içerik ve biyoyararlanım okuryazarlığı",
    ],
    whatsappPrompt:
      "Merhaba Hayal Eczanesi, vitamin/mineral ve fitoterapi desteklerinin zamanlaması hakkında danışmak istiyorum.",
  },
  {
    id: "kronik-takip",
    code: "05",
    title: "KRONİK TAKİP",
    shortLabel: "Kronik Takip",
    subtitle: "Sürekli Sağlık & Ölçüm Desteği",
    headline: "Düzenli tedavinizde Yenimahalle'deki ulaşılabilir noktanız.",
    description:
      "Tansiyon, diyabet ve solunum yolu tedavilerinde ev tipi cihazların doğru ölçüm tekniği, inhaler/insülin kalemi kullanımı ve raporlu ilaç takibinde yanınızdayız.",
    bgHex: "#130B10",
    accentHex: "#FDBA74",
    liquidHex: "#FB923C",
    glassTint: "#4A1E2F",
    specs: [
      "Tansiyon ve kan şekeri ölçüm tekniği kontrolü",
      "İnhaler, göz damlası ve kalem form uygulama eğitimi",
      "Raporlu ilaçların düzenli kullanım takibi",
    ],
    whatsappPrompt:
      "Merhaba Hayal Eczanesi, düzenli kullandığım ilaçlar ve ölçüm cihazları hakkında danışmak istiyorum.",
  },
];
