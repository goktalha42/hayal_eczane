import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";
import { PHARMACY_DATA } from "@/data/pharmacy";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";

const cormorant = Cormorant_Garamond({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${PHARMACY_DATA.name} | Yenimahalle, Ankara — Modern Eczacılık ve Sağlık Danışmanlığı`,
  description: PHARMACY_DATA.description,
  keywords: [
    "Hayal Eczanesi",
    "Yenimahalle eczane",
    "Karşıyaka Mahallesi eczane",
    "Ankara eczane",
    "521. cadde eczane",
    "dermokozmetik danışmanlık Ankara",
    "nöbetçi eczane Yenimahalle",
  ],
  openGraph: {
    title: `${PHARMACY_DATA.name} — ${PHARMACY_DATA.tagline}`,
    description: PHARMACY_DATA.description,
    locale: "tr_TR",
    type: "website",
  },
};

const pharmacyJsonLd = {
  "@context": "https://schema.org",
  "@type": "Pharmacy",
  name: PHARMACY_DATA.name,
  description: PHARMACY_DATA.description,
  telephone: PHARMACY_DATA.phone.schemaTelephone,
  hasMap: PHARMACY_DATA.address.mapsUrl,
  founder: {
    "@type": "Person",
    name: PHARMACY_DATA.pharmacist,
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: PHARMACY_DATA.address.lat,
    longitude: PHARMACY_DATA.address.lng,
  },
  address: {
    "@type": "PostalAddress",
    streetAddress: PHARMACY_DATA.address.line1,
    addressLocality: PHARMACY_DATA.address.district,
    addressRegion: PHARMACY_DATA.address.city,
    addressCountry: "TR",
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "08:30",
      closes: "19:00",
    },
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Saturday"],
      opens: "09:30",
      closes: "17:00",
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="tr"
      className={`${cormorant.variable} ${jakarta.variable} ${jetbrains.variable}`}
    >
      <body className="min-h-screen bg-[#E7ECE8] text-[#0F2920] antialiased relative">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(pharmacyJsonLd) }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 botanical-grain"
        />
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
      </body>
    </html>
  );
}
