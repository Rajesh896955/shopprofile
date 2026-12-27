import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import LandingPageTemplate from "../components/LandingPageTemplate";

export const metadata: Metadata = buildMetadata({
  title: "Online Catalogue for Small Business",
  description:
    "Create an online product catalogue for your small business in minutes. Showcase products, prices, and categories with a simple link and QR code.",
  path: "/online-catalogue-for-small-business",
  keywords: [
    "Online Catalogue for Small Business",
    "Online Product Catalogue for Small Business",
    "Small Business Digital Catalogue",
    "Free Online Shop Catalogue",
  ],
});

export default function OnlineCatalogueForSmallBusinessPage() {
  return (
    <LandingPageTemplate
      breadcrumbLabel="Online Catalogue for Small Business"
      path="/online-catalogue-for-small-business"
      badge="Small Business Catalogue"
      h1="Online Product Catalogue Built for Small Businesses"
      intro="Give your small business a professional online catalogue without hiring a web developer. Organize products by category, display clear pricing, and share your store link everywhere."
      benefitsTitle="How an Online Catalogue Helps Small Businesses Grow"
      benefits={[
        {
          title: "Professional Brand Image",
          description:
            "Present your products in a clean, organized storefront that builds trust with both walk-in and online customers.",
        },
        {
          title: "Easy Category Management",
          description:
            "Group your items into clear categories so customers can quickly find what they need on mobile or desktop.",
        },
        {
          title: "Zero Coding or Maintenance",
          description:
            "Add new arrivals, edit prices, or hide out-of-stock items from your phone in seconds.",
        },
        {
          title: "Built-In QR Code & Link Sharing",
          description:
            "Every small business catalogue comes with a downloadable QR code for your counter, packaging, and flyers.",
        },
      ]}
      useCasesTitle="Perfect for Every Type of Small Business"
      useCases={[
        "Local retail shops, gift stores, and stationery shops",
        "Salons, spas, and service-based businesses",
        "Cafes, restaurants, cloud kitchens, and bakeries",
        "Hardware, electrical, and home improvement stores",
      ]}
      faqs={[
        {
          q: "Can I start my small business catalogue for free?",
          a: "Yes. You can create your digital shop profile and start adding products for free.",
        },
        {
          q: "Can I update my catalogue from my mobile phone?",
          a: "Yes. ShopProfiles is mobile-friendly, so you can manage products, prices, and store details right from your phone.",
        },
      ]}
      relatedLinks={[
        { label: "Online Product Catalogue", href: "/online-product-catalogue" },
        { label: "WhatsApp Product Catalogue", href: "/whatsapp-product-catalogue" },
        { label: "Digital Business Profile", href: "/digital-business-profile" },
        { label: "Pricing Plans", href: "/pricing" },
      ]}
    />
  );
}
