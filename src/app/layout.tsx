import type { Metadata, Viewport } from "next";
import { ToastProvider } from "@/components/Toast";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "https://wasla.me"),
  title: {
    default: "وصلة — كل روابطك وأدواتك الرقمية في مكان واحد",
    template: "%s · وصلة",
  },
  description:
    "وصلة منصة عربية لتوليد صفحات Bio Link وإنشاء روابط مختصرة وQR كود وتحليلات متقدمة وأكثر من 115 أداة رقمية مجانية.",
  keywords: ["وصلة", "WASLA", "Bio Link", "Linktree", "اختصار روابط", "QR Code", "أدوات رقمية"],
  applicationName: "وصلة WASLA",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon-192.png",
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    locale: "ar_AR",
    url: "https://wasla.me",
    siteName: "وصلة WASLA",
    title: "وصلة — كل روابطك وأدواتك الرقمية في مكان واحد",
    description:
      "منصة عربية لتوليد صفحات Bio Link وإنشاء روابط مختصرة وQR كود وتحليلات متقدمة وأكثر من 115 أداة رقمية مجانية.",
    images: ["/og-image.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "وصلة — كل روابطك وأدواتك الرقمية في مكان واحد",
    description:
      "منصة عربية لتوليد صفحات Bio Link وإنشاء روابط مختصرة وQR كود وتحليلات متقدمة وأكثر من 115 أداة رقمية مجانية.",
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
