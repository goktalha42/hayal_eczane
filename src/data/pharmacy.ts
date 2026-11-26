export interface DaySchedule {
  day: string;
  shortDay: string;
  open: string | null;
  close: string | null;
  hoursText: string;
  isClosed: boolean;
}

export interface ConsultationArea {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  imageAlt: string;
  accentLabel: string;
  highlights: string[];
  consultationNote: string;
  whatsappPrompt: string;
}

export interface HealthGuideArticle {
  id: string;
  category: string;
  season: string;
  readTime: string;
  title: string;
  summary: string;
  keyTakeaways: string[];
  sections: {
    heading: string;
    body: string;
  }[];
  pharmacistTip: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

const WHATSAPP_NUMBER = "903123361565";

export function buildWhatsappHref(message?: string): string {
  const defaultMsg =
    "Merhaba Hayal Eczanesi, danışmanlık almak istediğim bir konu var.";
  const text = encodeURIComponent(message ?? defaultMsg);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
}

export const PHARMACY_DATA = {
  name: "Hayal Eczanesi",
  shortName: "Hayal",
  pharmacist: "Ecz. Hanife GÖK DEMİR",
  tagline: "Bilimin Zarafeti, Şifanın Huzurlu Hali",
  heroEyebrow: "Karşıyaka · Yenimahalle, Ankara",
  description:
    "Ecz. Hanife GÖK DEMİR yönetiminde, Ankara Yenimahalle Karşıyaka Mahallesi'nde bilimsel eczacılık rehberliği, dermokozmetik cilt danışmanlığı, anne-bebek bakımı ve kişiye özel sağlık desteği sunan modern eczaneniz.",
  address: {
    line1: "Karşıyaka Mahallesi, 521. Cadde No: 8/A",
    district: "Yenimahalle",
    city: "Ankara",
    full: "Karşıyaka Mahallesi, 521. Cadde No: 8/A, Yenimahalle / Ankara",
    lat: 39.9712602,
    lng: 32.7919924,
    coordinatesLabel: "39.97°N · 32.79°E",
    mapsUrl: "https://maps.app.goo.gl/AEDnyU353iNWsvU76",
    mapsEmbedUrl:
      "https://www.google.com/maps?q=39.9712602,32.7919924(Hayal%20Eczanesi)&z=17&output=embed",
  },
  phone: {
    display: "0312 336 15 65",
    telHref: "tel:+903123361565",
    schemaTelephone: "+90-312-336-15-65",
    whatsappNumber: WHATSAPP_NUMBER,
  },
  hoursSummary: [
    { label: "Hafta İçi (Pzt – Cum)", value: "08:30 – 19:00" },
    { label: "Cumartesi", value: "09:30 – 17:00" },
    { label: "Pazar", value: "Kapalı" },
  ],
  schedule: [
    {
      day: "Pazartesi",
      shortDay: "Pzt",
      open: "08:30",
      close: "19:00",
      hoursText: "08:30 – 19:00",
      isClosed: false,
    },
    {
      day: "Salı",
      shortDay: "Sal",
      open: "08:30",
      close: "19:00",
      hoursText: "08:30 – 19:00",
      isClosed: false,
    },
    {
      day: "Çarşamba",
      shortDay: "Çar",
      open: "08:30",
      close: "19:00",
      hoursText: "08:30 – 19:00",
      isClosed: false,
    },
    {
      day: "Perşembe",
      shortDay: "Per",
      open: "08:30",
      close: "19:00",
      hoursText: "08:30 – 19:00",
      isClosed: false,
    },
    {
      day: "Cuma",
      shortDay: "Cum",
      open: "08:30",
      close: "19:00",
      hoursText: "08:30 – 19:00",
      isClosed: false,
    },
    {
      day: "Cumartesi",
      shortDay: "Cmt",
      open: "09:30",
      close: "17:00",
      hoursText: "09:30 – 17:00",
      isClosed: false,
    },
    {
      day: "Pazar",
      shortDay: "Paz",
      open: null,
      close: null,
      hoursText: "Kapalı",
      isClosed: true,
    },
  ] as DaySchedule[],

  /**
   * NÖBETÇİ ECZANE TAKVİMİ:
   * Eczanenizin nöbetçi olduğu günleri "YYYY-AA-GG" formatında bu listeye ekleyin.
   * Örnek: ["2026-12-04", "2026-12-19"]
   * Listede bugünün tarihi yer aldığında web sitesi otomatik olarak
   * "Bugün Nöbetçiyiz · 24 Saat Açık" görünümüne geçer.
   */
  dutyDates: [] as string[],

  officialDutyLookupUrl: "https://www.aeo.org.tr/nobetci-eczaneler",

  philosophyPillars: [
    {
      number: "01",
      title: "Bilimsel ve Kanıta Dayalı Rehberlik",
      summary:
        "Her danışanımızla geçirilen zaman, doğru ilaç kullanımı ve etkin sağlık okuryazarlığına odaklanır.",
      detail:
        "Reçeteli tedavilerinizin kullanım zamanlaması, besin ve ilaç etkileşimleri ile olası yan etkiler konusunda anlaşılır, sakin ve eksiksiz eczacı bilgilendirmesi sunuyoruz.",
    },
    {
      number: "02",
      title: "Kişiye Özel Cilt ve Yaşam Özeni",
      summary:
        "Her cilt bariyeri, her dönem ve her aile dinamiği farklıdır; önerilerimiz hazır kalıplara değil sizin ihtiyacınıza dayanır.",
      detail:
        "Ankara'nın kuru karasal iklimine uygun nem dengesi, hassas bebek cildi bakımı veya mevsimsel geçiş desteği için bilimsel içerik okuryazarlığıyla yanınızdayız.",
    },
    {
      number: "03",
      title: "Karşıyaka'da Samimi Sağlık Noktası",
      summary:
        "Kapımızdan içeri girdiğiniz anda acele ettirilmeyen, dinlenilen ve güvenle soru sorabileceğiniz bir klinik huzur.",
      detail:
        "Yenimahalle Karşıyaka Mahallesi 521. Cadde'deki eczanemizde hem yüz yüze hem de WhatsApp hattımız üzerinden hızlı bilgilendirme sağlıyoruz.",
    },
  ],

  consultations: [
    {
      id: "dermokozmetik",
      index: "01",
      title: "Dermokozmetik & Cilt Bariyeri Danışmanlığı",
      subtitle: "Cilt tipinize ve Ankara iklimine uygun bilinçli rutin",
      description:
        "İçerik listelerini okuyarak cilt bariyerinizi yormadan destekleyen temizleyici, nemlendirici ve güneş koruyucu yaklaşımlar hakkında eczacı görüşü alın.",
      image: "/images/dermocosmetics-care.png",
      imageAlt: "Traverten taş yüzey üzerinde cam dermokozmetik serum şişeleri",
      accentLabel: "Klinik Cilt Rehberliği",
      highlights: [
        "Kuru, hassas, akneye eğilimli ve leke hassasiyeti olan ciltler için içerik değerlendirmesi",
        "Mevsim geçişlerinde kuruyan cilt bariyerini onarmaya yönelik katmanlama bilgisi",
        "Dört mevsim düzenli UV koruyucu seçimi ve doğru uygulama miktarı rehberliği",
        "Reçeteli dermatolojik tedavilerle uyumlu destekleyici bakım önerileri",
      ],
      consultationNote:
        "Mevcut bakım ürünlerinizin fotoğraflarını WhatsApp üzerinden paylaşarak uyumluluk hakkında ön bilgi alabilirsiniz.",
      whatsappPrompt:
        "Merhaba Hayal Eczanesi, cilt tipim ve dermokozmetik bakım rutini hakkında danışmanlık almak istiyorum.",
    },
    {
      id: "anne-bebek",
      index: "02",
      title: "Anne & Bebek Bakım Rehberliği",
      subtitle: "Yenidoğandan itibaren hassas dönemler için nazik özen",
      description:
        "Gebelik, emzirme ve bebeklik dönemlerinde güvenle tercih edilebilecek bakım rutinleri, pişik koruması ve beslenme destekleri konusunda yanınızdayız.",
      image: "/images/maternal-baby-care.png",
      imageAlt: "Organik pamuk müslin kumaş ve hassas bebek bakım şişesi",
      accentLabel: "Hassas Dönem Desteği",
      highlights: [
        "Yenidoğan banyo, nemlendirme ve pişik bariyer bakımı hakkında bilgilendirme",
        "Gebelik ve emzirme döneminde içerik güvenliği odaklı ürün seçimi",
        "Bebeklerde ateş ölçümü, nazal hijyen ve burun aspiratörü doğru kullanım eğitimi",
        "Ek gıda ve büyüme dönemlerinde hekim önerisiyle uyumlu destek takibi",
      ],
      consultationNote:
        "Bebeğinizin ay bilgisini veya hassasiyetini paylaşarak uygun bakım seçenekleri hakkında bilgi sorabilirsiniz.",
      whatsappPrompt:
        "Merhaba Hayal Eczanesi, anne ve bebek bakımı konusunda eczacınıza bir soru sormak istiyorum.",
    },
    {
      id: "majistral",
      index: "03",
      title: "Majistral Formülasyon & Reçete Danışmanlığı",
      subtitle: "Hekiminizin kişiye özel reçeteleri için hassas hazırlık",
      description:
        "Dermatoloji ve uzman hekimler tarafından kişiye özel düzenlenen majistral formüllerin titizlikle hazırlanması ve reçeteli ilaç kullanım eğitimi.",
      image: "/images/magistral-compounding.png",
      imageAlt: "Cam havan, tokmak ve hassas majistral eczacılık laboratuvarı",
      accentLabel: "Laboratuvar Hassasiyeti",
      highlights: [
        "Uzman hekim reçetelerine göre kişiselleştirilmiş majistral hazırlık",
        "İlaçların aç/tok zamanlaması ve diğer ilaçlarla olası etkileşim kontrolü",
        "İnhaler, insülin kalemi, göz damlası ve sprey formlarının uygulamalı anlatımı",
        "Soğuk zincir ve hassas saklama koşulları hakkında detaylı bilgilendirme",
      ],
      consultationNote:
        "Majistral reçetelerinizin hazırlanma süresi hakkında önceden telefon veya WhatsApp ile bilgi alabilirsiniz.",
      whatsappPrompt:
        "Merhaba Hayal Eczanesi, reçeteli / majistral hazırlık hakkında bilgi almak istiyorum.",
    },
    {
      id: "takviye-fitoterapi",
      index: "04",
      title: "Gıda Takviyeleri & Fitoterapi Bilgilendirmesi",
      subtitle: "Rastgele değil, biyoyararlanım ve etkileşim bilinciyle",
      description:
        "Vitamin, mineral, omega-3 ve bitkisel desteklerin kullandığınız düzenli ilaçlarla etkileşip etkileşmediğini değerlendirerek doğru zamanlamayı planlıyoruz.",
      image: "/images/hero-botanical-pharmacy.png",
      imageAlt: "Amber cam şişeler, taze okaliptüs ve papatya ile botanik eczacılık",
      accentLabel: "Botanik & Biyoyararlanım",
      highlights: [
        "Kullandığınız düzenli ilaçlarla bitkisel ürün etkileşim kontrolü",
        "D vitamini, magnezyum formları, demir ve B12 emilim zamanlaması rehberi",
        "Mevsimsel bağışıklık ve enerji dengesi için bilimsel destek okuryazarlığı",
        "Yaşa ve yaşam tarzına göre sadeleştirilmiş günlük kullanım planı",
      ],
      consultationNote:
        "Kullandığınız düzenli ilaçlar varsa bitkisel veya vitamin desteği başlamadan önce mutlaka eczacınıza danışın.",
      whatsappPrompt:
        "Merhaba Hayal Eczanesi, kullandığım takviye/vitaminlerin zamanlaması ve uyumu hakkında danışmak istiyorum.",
    },
    {
      id: "kronik-takip",
      index: "05",
      title: "Kronik Tedavi Takibi & Temel Ölçümler",
      subtitle: "Düzenli sağlık yolculuğunuzda ulaşılabilir takip noktası",
      description:
        "Tansiyon, diyabet ve solunum yolu tedavilerinde cihaz kullanım doğruluğu, raporlu ilaç takibi ve günlük ölçüm bilincinde sürekli destek.",
      image: "/images/dermocosmetics-care.png",
      imageAlt: "Düzenli sağlık danışmanlığı ve ölçüm rehberliği",
      accentLabel: "Sürekli Sağlık Desteği",
      highlights: [
        "Ev tipi tansiyon ve şeker ölçüm cihazlarının doğru kullanım tekniği kontrolü",
        "Raporlu ve düzenli kullanılan ilaçların doz takibi ve hatırlatma planı",
        "Seyahat öncesi ilaç saklama ve acil durum hazırlık rehberliği",
        "Sağlıklı yaşam alışkanlıkları için düzenli yüz yüze eczacı görüşmesi",
      ],
      consultationNote:
        "Cihaz ölçüm tekniğinizi veya ilaç saatlerinizi düzenlemek için eczanemize uğrayabilirsiniz.",
      whatsappPrompt:
        "Merhaba Hayal Eczanesi, düzenli kullandığım ilaçların takibi ve cihaz kullanımı hakkında bilgi almak istiyorum.",
    },
  ] as ConsultationArea[],

  healthGuides: [
    {
      id: "ankara-kuru-iklim-cilt",
      category: "Dermokozmetik",
      season: "Karasal İklim Rehberi",
      readTime: "3 dk okuma",
      title: "Ankara'nın Kuru Havasında Cilt Bariyeri Nasıl Korunur?",
      summary:
        "Düşük nem oranı ve sert rüzgârların zayıflattığı cilt bariyerini seramid, hyaluronik asit ve nazik temizleyicilerle dengelemenin pratik yolları.",
      keyTakeaways: [
        "Yüz yıkamada çok sıcak su yerine ılık su tercih edin.",
        "Nemlendiriciyi cilt hafif nemliyken ilk 60 saniye içinde uygulayın.",
        "Kış güneşinde dahi UV ışınları bariyer hassasiyetini artırabilir.",
      ],
      sections: [
        {
          heading: "Neden Cilt Çabuk Gerilir?",
          body: "Ankara gibi karasal iklime sahip şehirlerde bağıl nemin düşmesi ve kapalı alan ısıtıcıları cilt yüzeyinden transepidermal su kaybını hızlandırır. Bu durum özellikle yanak ve göz çevresinde kuruluk, pullanma ve kızarıklığa yol açabilir.",
        },
        {
          heading: "Nazik Temizlik ve Bariyer Onarımı",
          body: "Köpüren ve cildi gıcırdatan temizleyiciler yerine pH dengeli, sülfatsız temizleme jelleri veya sütleri kullanmak ilk adımdır. Ardından seramid, panthenol (B5) ve skualen içeren formüller su kaybını azaltmaya yardımcı olur.",
        },
        {
          heading: "Hatalı Katmanlamadan Kaçının",
          body: "Aynı akşam içinde yüksek oranlı AHA/BHA asitler ile retinoidleri birleştirmek bariyeri zayıflatabilir. Aktif içerikleri haftanın farklı akşamlarına bölmek ve cildi dinlendirmek çok daha sürdürülebilir bir sonuç verir.",
        },
      ],
      pharmacistTip:
        "Cildinizde yanma veya ani hassasiyet başladığında tüm aktif asitlere kısa bir mola verip yalnızca nazik temizleyici, bariyer krem ve güneş koruyucuya dönmeniz önerilir.",
    },
    {
      id: "magnezyum-ve-vitamin-zamanlamasi",
      category: "Bilimsel Rehber",
      season: "Günlük Takip",
      readTime: "4 dk okuma",
      title: "Vitamin ve Minerallerde Doğru Zamanlama ve Etkileşim Bilinci",
      summary:
        "D vitamini, demir, magnezyum ve kalsiyum gibi desteklerin birbirinin emilimini engellemeden gün içine nasıl yerleştirileceği üzerine pratik özet.",
      keyTakeaways: [
        "Yağda çözünen D, E, K ve Omega-3 destekleri sağlıklı yağ içeren bir öğünle daha iyi emilir.",
        "Demir ile kalsiyum veya çay/kahve aynı anda alınmamalıdır.",
        "B kompleks vitaminler enerji metabolizması nedeniyle sabah saatlerinde daha uygundur.",
      ],
      sections: [
        {
          heading: "Emilimi Artıran Küçük Detaylar",
          body: "Bir takviyenin kalitesi kadar günün hangi saatinde ve neyle birlikte alındığı da önem taşır. Örneğin D vitamini ve Omega-3 yağ asitleri kahvaltı veya öğle yemeği gibi yağ içeren bir ana öğünle birlikte alındığında emilim verimi yükselir.",
        },
        {
          heading: "Birlikte Alınmaması Gereken İkililer",
          body: "Demir takviyeleri süt ürünleri, kalsiyum destekleri, siyah çay ve kahve ile aynı saatte alındığında bağırsaktan emilimi belirgin biçimde düşebilir. En az 2 saat aralık bırakmak faydalıdır.",
        },
        {
          heading: "İlaç Etkileşimlerini İhmal Etmeyin",
          body: "Tiroid ilaçları, bazı antibiyotikler ve mide koruyucular mineral destekleriyle etkileşime girebilir. Reçeteli ilaç kullanıyorsanız destek programınızı mutlaka hekiminiz ve eczacınızla paylaşın.",
        },
      ],
      pharmacistTip:
        "Magnezyum formları kullanım amacına göre farklılık gösterir; akşam rahatlaması için glisinat formu sıklıkla tercih edilirken, sindirim veya enerji odaklı formlar gün içine yayılabilir.",
    },
    {
      id: "bebek-cildi-mevsim-bakimi",
      category: "Anne & Bebek",
      season: "Hassas Bakım",
      readTime: "3 dk okuma",
      title: "Yenidoğan ve Bebek Cildinde İlk Aylarda Sadelik İlkesi",
      summary:
        "Yetişkin cildine kıyasla daha ince olan bebek cildini parfümsüz, kısa içerik listeli ve koruyucu rutinlerle nasıl destekleyebilirsiniz?",
      keyTakeaways: [
        "Banyo suyu 36–37°C civarında ılık olmalı, süre 5–10 dakikayı geçmemelidir.",
        "Parfüm, alkol ve sert sülfat içeren ürünlerden kaçınılmalıdır.",
        "Bez bölgesinde hava aldırmak ve bariyer krem kullanmak tahrişi önlemeye yardımcı olur.",
      ],
      sections: [
        {
          heading: "Daha Az Ürün, Daha Yüksek Güven",
          body: "Bebek cildinin koruyucu asit mantosu yaşamın ilk aylarında olgunlaşmaya devam eder. Bu nedenle cildi yormayan, hipoalerjenik ve yalnızca ihtiyaç duyulan ürünlerle sade bir bakım rutini kurmak en sağlıklı yaklaşımdır.",
        },
        {
          heading: "Banyo Sonrası Nem Kilidi",
          body: "Banyodan çıktıktan sonra bebeğin cildini yumuşak pamuklu bir havluyla ovalamadan tampon hareketlerle kurulayın ve cildi nemliyken bebeklere özel losyon veya krem uygulayın.",
        },
      ],
      pharmacistTip:
        "Bez bölgesinde uzun süren, parlak kırmızı veya döküntülü bir tablo gözlemlediğinizde standart bakım kremiyle yetinmeyip çocuk hekiminize danışmanız önemlidir.",
    },
    {
      id: "gunes-koruyucu-dogru-kullanim",
      category: "Koruyucu Sağlık",
      season: "Dört Mevsim",
      readTime: "3 dk okuma",
      title: "Güneş Koruyucuda Sık Yapılan 4 Hata ve İki Parmak Kuralı",
      summary:
        "Etiket üzerindeki SPF değerinden gerçek anlamda faydalanabilmek için uygulama miktarı, yenileme sıklığı ve filtre tipleri hakkında bilmeniz gerekenler.",
      keyTakeaways: [
        "Yüz ve boyun bölgesi için yaklaşık iki parmak uzunluğunda miktar gerekir.",
        "Dışarı çıkmadan 15–20 dakika önce uygulanmalı ve 2–3 saatte bir yenilenmelidir.",
        "Bulutlu havalarda ve cam kenarında UVA ışınları etkisini sürdürür.",
      ],
      sections: [
        {
          heading: "Miktar Yetersizse Koruma Düşer",
          body: "SPF 50 etiketi, ürün cilt yüzeyine santimetrekare başına 2 mg uygulandığında geçerlidir. İncecik bir tabaka sürmek koruma faktörünü beklenenden çok daha aşağı çeker. Yüz ve boyun için pratik ölçü işaret ve orta parmak boyunca iki şerit uygulamaktır.",
        },
        {
          heading: "Kimyasal mı, Mineral Filtre mi?",
          body: "Hassas, rozaseaya eğilimli veya bebek/çocuk ciltlerinde çinko oksit ve titanyum dioksit içeren mineral filtreler genellikle daha iyi tolere edilir. Karma ve yağlı ciltlerde ise hafif dokulu, komedojenik olmayan hibrit veya yeni nesil filtreler gün içi konfor sağlar.",
        },
      ],
      pharmacistTip:
        "Makyaj üzerine güneş koruyucu yenilemek gün içinde zor geliyorsa, renkli güneş koruyucu stick veya hafif mist alternatifleri konusunda eczacınızdan destek alabilirsiniz.",
    },
  ] as HealthGuideArticle[],

  faqs: [
    {
      question: "Hayal Eczanesi çalışma saatleri nedir?",
      answer:
        "Eczanemiz hafta içi Pazartesi'den Cuma'ya 08:30 – 19:00, Cumartesi günleri ise 09:30 – 17:00 saatleri arasında hizmet vermektedir. Pazar günleri kapalıdır (nöbetçi olduğumuz günler hariç).",
    },
    {
      question: "Nöbetçi olduğunuz günleri nasıl öğrenebilirim?",
      answer:
        "Eczanemiz nöbetçi olduğu günlerde sayfamızın üst kısmındaki canlı durum göstergesi otomatik olarak 'Bugün Nöbetçiyiz · 24 Saat Açık' moduna geçer. Ayrıca Ankara genelindeki güncel nöbetçi eczaneler için sayfamızdaki Ankara Eczacı Odası resmi sorgulama bağlantısını her an kullanabilirsiniz.",
    },
    {
      question: "WhatsApp hattınızdan hangi konularda bilgi alabilirim?",
      answer:
        "0312 336 15 65 numaralı WhatsApp hattımızdan çalışma saatlerimiz, konum tarifi, majistral reçetenizin hazırlık durumu, dermokozmetik/anne-bebek danışmanlığı ve sağlık okuryazarlığı kapsamındaki sorularınız için bize ulaşabilirsiniz.",
    },
    {
      question: "Web siteniz üzerinden çevrimiçi ilaç veya ürün satışı yapılıyor mu?",
      answer:
        "Hayır. Türkiye Cumhuriyeti 6197 sayılı Eczacılar ve Eczaneler Hakkında Kanun ve TİTCK mevzuatı gereğince internet üzerinden ilaç satışı kesinlikle yapılmamaktadır. Web sitemiz yalnızca Hayal Eczanesi'nin iletişim, çalışma saatleri ve genel sağlık bilgilendirmesi amacıyla hazırlanmıştır.",
    },
    {
      question: "Cilt analizi veya dermokozmetik rutin danışmanlığı için randevu gerekir mi?",
      answer:
        "Hayır, hafta içi 08:30 – 19:00 ve Cumartesi 09:30 – 17:00 saatleri arasında Karşıyaka Mahallesi 521. Cadde No:8/A adresindeki eczanemize doğrudan gelebilirsiniz. Yoğun saatlerde beklememek için önceden 0312 336 15 65 üzerinden bize haber verebilirsiniz.",
    },
    {
      question: "Eczaneye ulaşım nasıl sağlanır?",
      answer:
        "Eczanemiz Ankara Yenimahalle'de, Karşıyaka Mahallesi 521. Cadde No:8/A adresinde yer almaktadır. Sayfamızdaki 'Yol Tarifi Al' butonuna dokunarak Google Haritalar üzerinden konumunuza göre adım adım rota oluşturabilirsiniz.",
    },
  ] as FaqItem[],

  trustTickerItems: [
    "KARŞIYAKA · YENİMAHALLE",
    "BİLİMSEL ECZACILIK REHBERLİĞİ",
    "DERMOKOZMETİK DANIŞMANLIK",
    "ANNE & BEBEK ÖZENİ",
    "MAJİSTRAL HASSASİYET",
    "6197 SAYILI KANUN UYUMLU",
    "HAFTA İÇİ 08:30 – 19:00",
    "CUMARTESİ 09:30 – 17:00",
  ],

  legalNotice:
    "Bu web sitesinde yer alan tüm bilgiler yalnızca genel bilgilendirme ve sağlık okuryazarlığı amaçlıdır; tanı ve tedavi yerine geçmez. 6197 sayılı Eczacılar ve Eczaneler Hakkında Kanun gereğince internet üzerinden ilaç satışı yapılmamaktadır. İlaç ve sağlık sorunlarınız için hekiminize ve eczacınıza danışınız.",
};
