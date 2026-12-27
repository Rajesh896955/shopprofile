import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import LandingPageTemplate from "../components/LandingPageTemplate";

export const metadata: Metadata = buildMetadata({
  title: "Free Digital Business Card for Shop & Local Business",
  description:
    "Create a free digital business card for your shop. Share your store address, opening hours, WhatsApp contact, product catalogue, and QR code in one link.",
  path: "/free-digital-business-card",
  keywords: [
    "Free Digital Business Card for Shop",
    "Digital Business Card",
    "Digital Visiting Card for Business",
    "Online Visiting Card for Shop",
  ],
});

export default function FreeDigitalBusinessCardPage() {
  return (
    <LandingPageTemplate
      breadcrumbLabel="Free Digital Business Card"
      path="/free-digital-business-card"
      badge="Digital Business Card"
      h1="Free Digital Business Card for Your Shop & Local Business"
      intro="Replace paper visiting cards that get lost. Create a free digital business card for your shop with your contact details, location, product catalogue, and scannable QR code."
      benefitsTitle="Why Switch to a Digital Business Card"
      benefits={[
        {
          title: "Never Run Out of Cards",
          description:
            "Share your digital visiting card unlimited times via WhatsApp, SMS, email, or QR code at zero printing cost.",
        },
        {
          title: "More Than Just a Phone Number",
          description:
            "Include your shop photos, product catalogue, opening hours, and Google Maps directions in one place.",
        },
        {
          title: "Instant Updates Anytime",
          description:
            "Changed your phone number, timings, or offers? Update your digital business card once and everyone sees the latest info.",
        },
        {
          title: "Scannable QR Code Included",
          description:
            "Print your ShopProfiles QR code on your shop counter, bills, or packaging so customers can save your details instantly.",
        },
      ]}
      useCasesTitle="Who Should Use a Digital Business Card"
      useCases={[
        "Shop owners, showroom managers, and local retailers",
        "Freelancers, consultants, and home-based entrepreneurs",
        "Service providers like electricians, plumbers, and salons",
        "Wholesalers and distributors meeting new clients daily",
      ]}
      faqs={[
        {
          q: "Is the digital business card really free to create?",
          a: "Yes. You can create your digital shop profile and digital business card for free on ShopProfiles.",
        },
        {
          q: "Can customers view my products from my digital business card?",
          a: "Yes. Unlike a basic visiting card, ShopProfiles lets you showcase your full product catalogue right inside your profile.",
        },
      ]}
      relatedLinks={[
        { label: "Digital Business Profile", href: "/digital-business-profile" },
        { label: "Digital Shop Profile", href: "/digital-shop-profile" },
        { label: "QR Code for Shop", href: "/qr-code-for-shop" },
        { label: "Pricing Plans", href: "/pricing" },
      ]}
    />
  );
}
