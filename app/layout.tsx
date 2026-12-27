import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import Header from "./header/page";
import Footer from "./fotter/page";
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE } from "@/lib/seo";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  title: {
    default: "Create Digital Shop Profile Online for Your Business | ShopProfiles",
    template: "%s | ShopProfiles",
  },

  description:
    "Create your free digital shop profile online. Showcase products, share your business catalogue, generate QR codes and connect with customers through WhatsApp.",

  keywords: [
    "Create Digital Shop Profile",
    "Digital Shop Profile",
    "Online Product Catalogue for Small Business",
    "Digital Business Profile",
    "QR Code for Shop",
    "Online Shop Catalogue",
    "Free Digital Business Card for Shop",
    "WhatsApp Product Catalogue",
    "ShopProfiles",
  ],

  authors: [{ name: "ShopProfiles Team" }],
  creator: SITE_NAME,
  publisher: SITE_NAME,

  alternates: {
    canonical: SITE_URL,
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "Create Digital Shop Profile Online for Your Business | ShopProfiles",
    description:
      "Create your free digital shop profile online. Showcase products, share your business catalogue, generate QR codes and connect with customers through WhatsApp.",
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "ShopProfiles Digital Shop Profile Preview",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Create Digital Shop Profile Online for Your Business | ShopProfiles",
    description:
      "Create your free digital shop profile online. Showcase products, share your business catalogue, generate QR codes and connect with customers through WhatsApp.",
    images: [DEFAULT_OG_IMAGE],
  },

  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f172a",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: SITE_URL,
        description:
          "Create your digital shop profile, showcase products, share your business and connect with customers using one simple link or QR code.",
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}${DEFAULT_OG_IMAGE}`,
        },
        contactPoint: {
          "@type": "ContactPoint",
          email: "shopprofile8969@gmail.com",
          contactType: "customer support",
          areaServed: "IN",
          availableLanguage: ["English", "Hindi"],
        },
      },
    ],
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} min-h-screen bg-white font-sans text-slate-900 antialiased`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Header />
        {children}
        <Footer />
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
