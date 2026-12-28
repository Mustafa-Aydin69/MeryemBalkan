import type { Metadata } from "next";
import { Geist, Geist_Mono, Pacifico } from "next/font/google";
import "./globals.css";
import PageTransition from "./components/PageTransition";
import CookieBanner from "./components/CookieBanner";
import MobileBottomNav from "./components/MobileBottomNav";
import ServiceWorkerRegister from "./components/ServiceWorkerRegister";
import ThemeSync from "./components/ThemeSync";
import { Toaster } from "sonner";
import { SITE_URL } from "./lib/seo";
import { themeScript } from "./lib/themeScript";

const pacifico = Pacifico({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-pacifico",
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Meryem Balkan | Gelinlik ve Abiye Kiralama",
    template: "%s | Meryem Balkan",
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Meryem Balkan",
  },
  description:
    "Erzincan'da gelinlik kiralama ve abiye kiralama hizmeti sunan Meryem Balkan Tasarım Atölyesi, özel dikim gelinlik ve nişanlık tasarımlarıyla düğün ve özel günleriniz için zarif ve kişiye özel çözümler sunar.",
  keywords: [
    "Erzincan gelinlik",
    "Erzincan abiye kiralama",
    "Erzincan gelinlik kiralama",
    "özel dikim gelinlik",
    "Meryem Balkan"
  ],
  icons: {
    icon: "/images/Anasayfa/Meryem_Balkan_Logo.jpg",
  },
  openGraph: {
    title: "Erzincan Gelinlik ve Abiye Kiralama | Meryem Balkan",
    description:
      "Erzincan'da özel dikim gelinlik ve abiye kiralama hizmeti.",
    images: ["/images/paylasim.jpg"],
    siteName: "Meryem Balkan",
    locale: "tr_TR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Erzincan Gelinlik ve Abiye Kiralama | Meryem Balkan",
    description: "Erzincan'da özel dikim gelinlik ve abiye kiralama hizmeti.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" suppressHydrationWarning={true}>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${pacifico.variable} antialiased min-h-screen bg-white dark:bg-gray-900`}
      >
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* Website Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "Meryem Balkan",
              alternateName: "Meryem Balkan Gelinlik ve Abiye Kiralama",
              url: "https://meryembalkan.com.tr"
            }),
          }}
        />

        {/* Organization Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "Meryem Balkan",
              url: "https://meryembalkan.com.tr",
              logo: "https://meryembalkan.com.tr/images/Anasayfa/Meryem_Balkan_Logo.jpg"
            }),
          }}
        />
        {/* LocalBusiness Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "BridalShop",
              name: "Meryem Balkan Tasarım Atölyesi",
              image: "https://meryembalkan.com.tr/images/Anasayfa/Meryem_Balkan_Logo.jpg",
              url: "https://meryembalkan.com.tr",
              telephone: "05437223746",
              address: {
                "@type": "PostalAddress",
                streetAddress: "Atatürk, Muhsin Yazıcıoğlu Cd. No: 15/B",
                addressLocality: "Erzincan",
                postalCode: "24100",
                addressCountry: "TR"
              },
              areaServed: "Erzincan",
              priceRange: "₺₺",
              sameAs: [
                "https://www.instagram.com/meryembalkan_ateiler/"
              ]
            }),
          }}
        />

        <ThemeSync />
        <ServiceWorkerRegister />
        <PageTransition />
        {children}
        <MobileBottomNav />
        <CookieBanner />
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
