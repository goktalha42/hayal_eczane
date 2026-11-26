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
  labelBgHex: string;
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
    bgHex: "#EDF4F0",
    accentHex: "#0F5132",
    liquidHex: "#10B981",
    glassTint: "#B7E4CE",
    labelBgHex: "#FAFBF9",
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
    bgHex: "#F7EFE8",
    accentHex: "#9A5B25",
    liquidHex: "#F59E0B",
    glassTint: "#F5D4AC",
    labelBgHex: "#FFFDF9",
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
    bgHex: "#EBF3F8",
    accentHex: "#0C4A6E",
    liquidHex: "#0EA5E9",
    glassTint: "#B3DCF5",
    labelBgHex: "#F8FCFF",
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
    bgHex: "#EEF5EC",
    accentHex: "#166534",
    liquidHex: "#22C55E",
    glassTint: "#BCE7C5",
    labelBgHex: "#FAFDF9",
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
    bgHex: "#F2EFF8",
    accentHex: "#5B21B6",
    liquidHex: "#8B5CF6",
    glassTint: "#D4C5F5",
    labelBgHex: "#FCFAFF",
    specs: [
      "Tansiyon ve kan şekeri ölçüm tekniği kontrolü",
      "İnhaler, göz damlası ve kalem form uygulama eğitimi",
      "Raporlu ilaçların düzenli kullanım takibi",
    ],
    whatsappPrompt:
      "Merhaba Hayal Eczanesi, düzenli kullandığım ilaçlar ve ölçüm cihazları hakkında danışmak istiyorum.",
  },
];
