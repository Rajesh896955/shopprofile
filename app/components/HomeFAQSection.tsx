import Link from "next/link";
import JsonLd from "./JsonLd";
import { ArrowRight } from "lucide-react";

const homeFaqs = [
  {
    q: "What is ShopProfiles?",
    a: "ShopProfiles is an online platform that helps local shops and small businesses create a mobile-friendly digital shop profile, showcase an online product catalogue, and share their store via a single link or QR code.",
  },
  {
    q: "How do I create a digital shop profile?",
    a: "Sign up for a free account, enter your shop name, contact details, and business hours, then add your products with photos and prices. Your digital shop profile and QR code are ready to share in minutes.",
  },
  {
    q: "Can customers order or enquire via WhatsApp?",
    a: "Yes. Customers can browse your online product catalogue and send product enquiries or orders directly to your WhatsApp number without needing to install any app.",
  },
  {
    q: "How does the QR code for my shop work?",
    a: "Every ShopProfiles store gets a unique QR code. You can print and display it at your shop counter, on packaging, or on visiting cards so customers can scan and view your digital catalogue instantly.",
  },
];

export default function HomeFAQSection() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: homeFaqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <section className="bg-slate-50 py-16 sm:py-20">
      <JsonLd data={faqJsonLd} />
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Frequently Asked Questions
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Everything you need to know about creating your digital shop profile.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {homeFaqs.map((faq) => (
            <div
              key={faq.q}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <h3 className="text-base font-bold text-slate-900">{faq.q}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{faq.a}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4 text-sm font-semibold">
          <Link
            href="/digital-shop-profile"
            className="text-indigo-600 hover:text-indigo-700"
          >
            Digital Shop Profile
          </Link>
          <span className="text-slate-300">•</span>
          <Link
            href="/online-product-catalogue"
            className="text-indigo-600 hover:text-indigo-700"
          >
            Online Product Catalogue
          </Link>
          <span className="text-slate-300">•</span>
          <Link
            href="/qr-code-for-shop"
            className="text-indigo-600 hover:text-indigo-700"
          >
            QR Code for Shop
          </Link>
          <span className="text-slate-300">•</span>
          <Link
            href="/digital-business-profile"
            className="text-indigo-600 hover:text-indigo-700"
          >
            Digital Business Profile
          </Link>
          <span className="text-slate-300">•</span>
          <Link
            href="/blog"
            className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-700"
          >
            Read SEO Guides <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
