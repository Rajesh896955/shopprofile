import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import LandingPageTemplate from "../components/LandingPageTemplate";

export const metadata: Metadata = buildMetadata({
  title: "Online Product Catalogue Maker for Small Business",
  description:
    "Build a mobile-friendly online product catalogue for your shop. Organize categories, display prices, and share your catalogue link on WhatsApp.",
  path: "/online-product-catalogue",
  keywords: [
    "Online Product Catalogue",
    "Product Catalogue Online",
    "Online Store for Small Business",
    "Digital Product Catalog",
  ],
});

export default function OnlineProductCataloguePage() {
  return (
    <LandingPageTemplate
      breadcrumbLabel="Online Product Catalogue"
      path="/online-product-catalogue"
      badge="Online Product Catalogue"
      h1="Showcase Your Products with an Online Product Catalogue"
      intro="Stop sending dozens of separate product photos on WhatsApp. Organize your inventory into a clean, searchable online product catalogue that customers love to browse."
      benefitsTitle="Features of ShopProfiles Online Catalogue"
      benefits={[
        {
          title: "Category-Wise Organization",
          description:
            "Group your products into clear categories so shoppers can find what they need in seconds.",
        },
        {
          title: "Clear Pricing & Descriptions",
          description:
            "Display product photos, prices, and key details cleanly without cluttered chat threads.",
        },
        {
          title: "Easy Updates Anytime",
          description:
            "Add new arrivals, update prices, or mark items out of stock from your dashboard in seconds.",
        },
        {
          title: "Built-In Cart & Enquiry Flow",
          description:
            "Let customers select multiple items and send their order list directly to your WhatsApp.",
        },
      ]}
      useCasesTitle="Who Uses an Online Product Catalogue?"
      useCases={[
        "Wholesalers and distributors sharing stock lists with retailers",
        "Boutiques and jewellery stores showcasing seasonal collections",
        "Restaurants, bakeries, and cloud kitchens displaying menus",
        "Home-based sellers and Instagram businesses",
      ]}
      faqs={[
        {
          q: "Can I share my online product catalogue on WhatsApp?",
          a: "Yes. Copy your unique ShopProfiles link and share it in WhatsApp chats, groups, or status updates.",
        },
        {
          q: "Is the catalogue mobile-friendly?",
          a: "Yes, every ShopProfiles catalogue is designed mobile-first for fast loading on smartphones.",
        },
      ]}
      relatedLinks={[
        { label: "Digital Shop Profile", href: "/digital-shop-profile" },
        { label: "QR Code for Shop", href: "/qr-code-for-shop" },
        { label: "How to Create an Online Product Catalogue", href: "/blog/how-to-create-an-online-product-catalogue" },
      ]}
    />
  );
}
