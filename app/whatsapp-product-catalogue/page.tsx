import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import LandingPageTemplate from "../components/LandingPageTemplate";

export const metadata: Metadata = buildMetadata({
  title: "WhatsApp Product Catalogue for Local Shops",
  description:
    "Create a shareable WhatsApp product catalogue for your shop. Send one clean catalogue link to customers instead of dozens of separate photos and prices.",
  path: "/whatsapp-product-catalogue",
  keywords: [
    "WhatsApp Product Catalogue",
    "Share Shop Catalogue on WhatsApp",
    "WhatsApp Catalogue for Business",
    "Online Shop Catalogue for WhatsApp",
  ],
});

export default function WhatsAppProductCataloguePage() {
  return (
    <LandingPageTemplate
      breadcrumbLabel="WhatsApp Product Catalogue"
      path="/whatsapp-product-catalogue"
      badge="WhatsApp Product Catalogue"
      h1="Share Your Shop Product Catalogue on WhatsApp in One Click"
      intro="Stop sending 20 separate product photos in WhatsApp chats. Create a clean, mobile-friendly WhatsApp product catalogue with prices, categories, and instant enquiry buttons."
      benefitsTitle="Why Use a Digital WhatsApp Product Catalogue"
      benefits={[
        {
          title: "One Link Instead of Cluttered Chats",
          description:
            "Send a single ShopProfiles link on WhatsApp so customers can browse your full catalogue without filling up their phone storage.",
        },
        {
          title: "Always Up-to-Date Prices & Stock",
          description:
            "Update product prices, descriptions, or availability once in your dashboard and every shared WhatsApp link reflects the change immediately.",
        },
        {
          title: "Direct WhatsApp Enquiries",
          description:
            "Customers can tap any product and message you directly on WhatsApp with zero commission or middleman fees.",
        },
        {
          title: "Works on Every Phone",
          description:
            "Your WhatsApp product catalogue opens fast in any mobile browser—no app download required for your buyers.",
        },
      ]}
      useCasesTitle="Built for Businesses That Sell on WhatsApp"
      useCases={[
        "Boutiques, saree & ethnic wear stores, and fashion resellers",
        "Home bakers, tiffin services, and local sweet shops",
        "Electronics, mobile accessories, and gadget dealers",
        "Wholesale suppliers, kirana stores, and local distributors",
      ]}
      faqs={[
        {
          q: "How do I share my product catalogue on WhatsApp?",
          a: "Once you add your products on ShopProfiles, copy your unique store link and paste it into any WhatsApp chat, group, or WhatsApp Business greeting message.",
        },
        {
          q: "Is there any commission on WhatsApp orders?",
          a: "No. Customers contact you directly on WhatsApp, and you keep 100% of your sales.",
        },
      ]}
      relatedLinks={[
        { label: "Online Product Catalogue", href: "/online-product-catalogue" },
        { label: "Digital Shop Profile", href: "/digital-shop-profile" },
        { label: "QR Code for Shop", href: "/qr-code-for-shop" },
        { label: "Pricing Plans", href: "/pricing" },
      ]}
    />
  );
}
