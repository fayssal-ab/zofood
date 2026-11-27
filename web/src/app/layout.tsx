import type { Metadata, Viewport } from "next";
import { Baloo_Bhaijaan_2, Cairo, Lilita_One } from "next/font/google";
import "./globals.css";
import Providers from "@/components/Providers";
import AppShell from "@/components/AppShell";
import { SITE } from "@/data/site";

const cairo = Cairo({ subsets: ["latin", "arabic"], variable: "--font-cairo", weight: ["400", "600", "700", "800", "900"] });
const lilita = Lilita_One({ subsets: ["latin"], variable: "--font-lilita", weight: "400" });
const baloo = Baloo_Bhaijaan_2({ subsets: ["arabic", "latin"], variable: "--font-baloo", weight: ["700", "800"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: "Zo Food · Tacos & Snack à Rabat",
  description: "Tacos, pizzas, pasticcio, burgers et sandwichs à Rabat. Commandez et réservez directement sur WhatsApp.",
  applicationName: "Zo Food",
  appleWebApp: { capable: true, title: "Zo Food", statusBarStyle: "default" },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
  openGraph: {
    title: "Zo Food · Tacos & Snack à Rabat",
    description: "Commandez vos tacos sur WhatsApp en un clic.",
    images: ["/icons/icon-512.png"],
    locale: "fr_MA",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#f26b1d",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" dir="ltr" className={`${cairo.variable} ${lilita.variable} ${baloo.variable}`}>
      <body className="app-backdrop min-h-dvh antialiased">
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}
