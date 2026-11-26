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
    bgHex: "#E7ECE8",
    accentHex: "#0F4C36",
    liquidHex: "#158058",
    glassTint: "#1C6B4E",
    labelBgHex: "#10241D",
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
    bgHex: "#EFE7DE",
    accentHex: "#8C4F1E",
    liquidHex: "#C97A2B",
    glassTint: "#9E5C25",
    labelBgHex: "#241911",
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
    bgHex: "#E3EBF0",
    accentHex: "#124B6E",
    liquidHex: "#1F74A8",
    glassTint: "#1B5A82",
    labelBgHex: "#101E29",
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
    bgHex: "#E6EDE4",
    accentHex: "#1E5C31",
    liquidHex: "#2A8547",
    glassTint: "#23693B",
    labelBgHex: "#112416",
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
    bgHex: "#EAE7EF",
    accentHex: "#4F2C82",
    liquidHex: "#7144B0",
    glassTint: "#553487",
    labelBgHex: "#1C142B",
    specs: [
      "Tansiyon ve kan şekeri ölçüm tekniği kontrolü",
      "İnhaler, göz damlası ve kalem form uygulama eğitimi",
      "Raporlu ilaçların düzenli kullanım takibi",
    ],
    whatsappPrompt:
      "Merhaba Hayal Eczanesi, düzenli kullandığım ilaçlar ve ölçüm cihazları hakkında danışmak istiyorum.",
  },
];
