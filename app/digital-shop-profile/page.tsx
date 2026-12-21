import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import LandingPageTemplate from "../components/LandingPageTemplate";

export const metadata: Metadata = buildMetadata({
  title: "Digital Shop Profile for Local Businesses",
  description:
    "Create your digital shop profile online in minutes. Showcase products, share your store link on WhatsApp, and attract local customers with ShopProfiles.",
  path: "/digital-shop-profile",
  keywords: [
    "Digital Shop Profile",
    "Create Digital Shop Profile",
    "Online Shop Profile",
    "Digital Profile for Shop",
  ],
});

export default function DigitalShopProfilePage() {
  return (
    <LandingPageTemplate
      breadcrumbLabel="Digital Shop Profile"
      path="/digital-shop-profile"
      badge="Digital Shop Profile"
      h1="Create Your Digital Shop Profile & Reach More Customers"
      intro="A digital shop profile gives your retail store, showroom, or local service business a clean, mobile-friendly online presence without the cost or complexity of building a custom website."
      benefitsTitle="Why Every Shop Needs a Digital Shop Profile"
      benefits={[
        {
          title: "One Shareable Store Link",
          description:
            "Share your shop link on WhatsApp, Instagram bio, Google Business Profile, and SMS so customers can browse anytime.",
        },
        {
          title: "24/7 Product Discovery",
          description:
            "Customers can check your products, prices, and store timings even after your physical shop closes.",
        },
        {
          title: "Instant WhatsApp Enquiries",
          description:
            "Turn profile visitors into direct WhatsApp conversations and orders with zero commission fees.",
        },
        {
          title: "No Technical Skills Required",
          description:
            "Set up your digital shop profile in minutes from your phone or computer and update items anytime.",
        },
      ]}
      useCasesTitle="Ideal for Local Businesses & Retailers"
      useCases={[
        "Clothing boutiques, footwear stores, and fashion showrooms",
        "Electronics, mobile accessories, and appliance shops",
        "Grocery stores, bakeries, sweet shops, and cafes",
        "Hardware, furniture, home decor, and gift shops",
      ]}
      faqs={[
        {
          q: "How long does it take to create a digital shop profile?",
          a: "You can create your account, add your shop details, and publish your first products in under 5 minutes.",
        },
        {
          q: "Do my customers need to download an app?",
          a: "No. Your digital shop profile opens directly in any mobile or desktop web browser.",
        },
      ]}
      relatedLinks={[
        { label: "Online Product Catalogue", href: "/online-product-catalogue" },
        { label: "QR Code for Shop", href: "/qr-code-for-shop" },
        { label: "Digital Business Profile", href: "/digital-business-profile" },
        { label: "Pricing Plans", href: "/pricing" },
      ]}
    />
  );
}
