import { Cormorant_Garamond, Jost } from "next/font/google";
import "./globals.css";

const displayFont = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display",
});

const bodyFont = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-body",
});

// Set NEXT_PUBLIC_SITE_URL in your hosting dashboard (e.g. https://francaandabanum.com).
// It is used for link previews (WhatsApp, Facebook, X) so they point at the live domain.
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://francawedsabanum.amdigital.ng";

// Link-preview photo (1200x630). Lives in public/images/wedding/og.jpg
const OG_IMAGE = {
  url: "/images/wedding/og1.jpg",
  width: 1200,
  height: 630,
  alt: "Franca & Abanum — December 12, 2026",
};

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Franca & Abanum — December 12, 2026",
  description: "Join us as we celebrate our wedding on December 12, 2026.",
  openGraph: {
    title: "Franca & Abanum are getting married",
    description: "December 12, 2026 · You are invited",
    siteName: "Franca & Abanum's Wedding",
    url: SITE_URL,
    type: "website",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Franca & Abanum are getting married",
    description: "December 12, 2026 · You are invited",
    images: [OG_IMAGE.url],
  },
};

export const viewport = {
  themeColor: "#fffdf8",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${displayFont.variable} ${bodyFont.variable}`}>
      <body className="relative">{children}</body>
    </html>
  );
}
