import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Pricing Plans — Affordable Digital Shop Profile",
  description:
    "Compare ShopProfiles pricing plans. Start with a free trial and upgrade to showcase unlimited products, QR codes, and WhatsApp ordering for your shop.",
  path: "/pricing",
  keywords: [
    "ShopProfiles pricing",
    "digital shop profile cost",
    "online product catalogue pricing",
    "small business storefront plans",
  ],
});

export default function PricingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
