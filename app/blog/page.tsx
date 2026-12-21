import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calendar, Clock } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { blogPosts } from "@/lib/blog-data";
import Breadcrumbs from "../components/Breadcrumbs";

export const metadata: Metadata = buildMetadata({
  title: "Blog — Digital Shop & Small Business Growth Guides",
  description:
    "Read practical guides on creating a digital shop profile, building an online product catalogue, using shop QR codes, and growing your small business online.",
  path: "/blog",
  keywords: [
    "digital shop profile blog",
    "small business marketing tips",
    "online product catalogue guide",
    "QR code for shop guide",
  ],
});

export default function BlogIndexPage() {
  return (
    <main className="min-h-screen bg-slate-50 py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: "Blog", href: "/blog" }]} />

        <div className="mt-6 max-w-3xl">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            ShopProfiles Blog &amp; Growth Guides
          </h1>
          <p className="mt-4 text-base leading-7 text-slate-600 sm:text-lg">
            Practical, step-by-step guides to help small business owners create a
            digital shop profile, showcase products online, and convert more
            customers.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {blogPosts.map((post) => (
            <article
              key={post.slug}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
            >
              <div>
                <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                  {post.category}
                </span>
                <h2 className="mt-3 text-lg font-bold leading-snug text-slate-900">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="hover:text-indigo-600"
                  >
                    {post.title}
                  </Link>
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {post.excerpt}
                </p>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {post.publishedAt}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {post.readingTime}
                  </span>
                </div>
                <Link
                  href={`/blog/${post.slug}`}
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  Read Article <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
