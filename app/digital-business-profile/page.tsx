import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import LandingPageTemplate from "../components/LandingPageTemplate";

export const metadata: Metadata = buildMetadata({
  title: "Digital Business Profile & Digital Visiting Card",
  description:
    "Create a modern digital business profile and digital visiting card for your business. Share contact info, location, and products in one link.",
  path: "/digital-business-profile",
  keywords: [
    "Digital Business Profile",
    "Digital Visiting Card for Business",
    "Digital Business Card",
    "Online Business Profile",
  ],
});

export default function DigitalBusinessProfilePage() {
  return (
    <LandingPageTemplate
      breadcrumbLabel="Digital Business Profile"
      path="/digital-business-profile"
      badge="Digital Business Profile"
      h1="Your Modern Digital Business Profile & Visiting Card"
      intro="Replace paper visiting cards that get lost. A ShopProfiles digital business profile combines your contact details, Google Maps location, social links, and product catalogue in one place."
      benefitsTitle="Why Switch to a Digital Business Profile?"
      benefits={[
        {
          title: "One-Tap Contact & Location",
          description:
            "Customers can call, WhatsApp, or open your shop directions with a single tap.",
        },
        {
          title: "Eco-Friendly & Cost-Effective",
          description:
            "No reprinting costs when your phone number, address, or offerings change.",
        },
        {
          title: "Build Instant Credibility",
          description:
            "A clean, structured digital business card makes your small business look established and trustworthy.",
        },
        {
          title: "Showcase Products & Services Together",
          description:
            "Unlike basic vCards, ShopProfiles lets you display your full product catalogue right inside your profile.",
        },
      ]}
      useCasesTitle="Who Benefits from a Digital Business Profile?"
      useCases={[
        "Local shop owners and retail store managers",
        "Service providers, salons, clinics, and repair centres",
        "Freelancers, consultants, and real estate agents",
        "B2B suppliers, traders, and manufacturers",
      ]}
      faqs={[
        {
          q: "What is the difference between a digital business card and ShopProfiles?",
          a: "A basic digital card only shares contact info, whereas ShopProfiles includes your full product catalogue, categories, and QR code.",
        },
        {
          q: "Can I share my digital business profile on WhatsApp?",
          a: "Yes, you can share your profile link or QR code on WhatsApp, email, and social media.",
        },
      ]}
      relatedLinks={[
        { label: "Digital Shop Profile", href: "/digital-shop-profile" },
        { label: "Benefits of Digital Business Cards", href: "/blog/benefits-of-digital-business-cards" },
        { label: "View Pricing", href: "/pricing" },
      ]}
    />
  );
}
