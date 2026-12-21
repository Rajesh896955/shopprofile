import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Contact ShopProfiles — Support & Business Inquiries",
  description:
    "Get in touch with the ShopProfiles team for support, onboarding help, or partnership inquiries. Reach us via email or our online contact form.",
  path: "/contact",
  keywords: [
    "contact ShopProfiles",
    "digital shop profile support",
    "ShopProfiles customer service",
  ],
});

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
