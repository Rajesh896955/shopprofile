import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Return & Refund Policy",
  description:
    "Read ShopProfiles' return and refund policy, including cancellation timelines, refund eligibility, and refund processing times.",
  path: "/return-refund-policy",
});

export { default } from "../return-refund/page";
