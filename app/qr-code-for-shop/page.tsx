import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import LandingPageTemplate from "../components/LandingPageTemplate";

export const metadata: Metadata = buildMetadata({
  title: "QR Code for Shop — Instant Digital Storefront Access",
  description:
    "Generate a custom QR code for your shop. Let walk-in customers scan and browse your online product catalogue, offers, and contact details.",
  path: "/qr-code-for-shop",
  keywords: [
    "QR Code for Shop",
    "Shop QR Code Menu",
    "QR Code Digital Catalogue",
    "QR Code for Small Business",
  ],
});

export default function QrCodeForShopPage() {
  return (
    <LandingPageTemplate
      breadcrumbLabel="QR Code for Shop"
      path="/qr-code-for-shop"
      badge="QR Code for Shop"
      h1="Turn Every Walk-In Visitor into a Connected Customer with a Shop QR Code"
      intro="Every ShopProfiles account includes a ready-to-print QR code linked directly to your digital shop profile and product catalogue."
      benefitsTitle="How a QR Code Helps Your Shop Grow"
      benefits={[
        {
          title: "Instant Scan-to-Browse",
          description:
            "Customers scan your counter QR code with their phone camera and immediately see your full catalogue.",
        },
        {
          title: "Print Anywhere",
          description:
            "Place your QR code on billing counters, shop windows, delivery bags, flyers, and visiting cards.",
        },
        {
          title: "Always Up to Date",
          description:
            "Update your products or prices online without ever needing to reprint your QR code.",
        },
        {
          title: "Faster In-Store Service",
          description:
            "Customers can browse variants and prices on their own phone even during busy hours.",
        },
      ]}
      useCasesTitle="Best Places to Display Your Shop QR Code"
      useCases={[
        "Billing counter standees and checkout desks",
        "Shop entrance glass doors for after-hours browsing",
        "Product packaging, carry bags, and invoice slips",
        "Printed pamphlets, banners, and business cards",
      ]}
      faqs={[
        {
          q: "Do I need to pay extra for the QR code?",
          a: "No, a unique QR code is automatically generated for your digital shop profile.",
        },
        {
          q: "Will my QR code change if I add new products?",
          a: "No. Your QR code points to your permanent shop link, so all updates appear automatically.",
        },
      ]}
      relatedLinks={[
        { label: "Digital Shop Profile", href: "/digital-shop-profile" },
        { label: "Online Product Catalogue", href: "/online-product-catalogue" },
        { label: "How QR Codes Help Small Business Owners", href: "/blog/how-qr-codes-help-small-business-owners" },
      ]}
    />
  );
}
