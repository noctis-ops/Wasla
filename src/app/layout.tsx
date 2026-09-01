import type { Metadata, Viewport } from "next";
import { ToastProvider } from "@/components/Toast";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import { appUrl } from "@/lib/env";
import "./globals.css";

const SITE_URL = appUrl();
const TITLE = "وصلة — كل روابطك وأدواتك الرقمية في مكان واحد";
const DESC =
  "وصلة منصة عربية لتوليد صفحات Bio Link وإنشاء روابط مختصرة وQR كود وتحليلات متقدمة و119 أداة رقمية مجانية.";
const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "وصلة WASLA",
  alternateName: "Wasla",
  url: SITE_URL,
  description: DESC,
  inLanguage: "ar",
  potentialAction: {
    "@type": "SearchAction",
    target: `${SITE_URL}/tools?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: "%s · وصلة" },
  description: DESC,
  keywords: ["وصلة", "WASLA", "Bio Link", "Linktree", "اختصار روابط", "QR Code", "أدوات رقمية"],
  applicationName: "وصلة WASLA",
  manifest: "/manifest.webmanifest",
  alternates: { canonical: "/" },
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon-192.png",
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    locale: "ar_AR",
    url: SITE_URL,
    siteName: "وصلة WASLA",
    title: TITLE,
    description: DESC,
    images: ["/og-image.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESC,
    images: ["/og-image.png"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#7c3aed",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Tajawal:wght@300;400;500;700;900&family=DM+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
        <ToastProvider>
          {children}
          <ServiceWorkerRegister />
        </ToastProvider>
      </body>
    </html>
  );
}
