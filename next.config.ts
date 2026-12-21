import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    return [
      {
        source: "/return-refund",
        destination: "/return-refund-policy",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "shopprofiles.in",
          },
        ],
        destination: "https://www.shopprofiles.in/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
