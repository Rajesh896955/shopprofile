import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/myProfile",
          "/myProfile/",
          "/store-profile",
          "/store-profile/",
          "/dashboard",
          "/dashboard/",
          "/login",
          "/signup",
          "/header",
          "/fotter",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
