import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        hostname: "avatars.githubusercontent.com",
        protocol: "https",
      },
    ],
  },
  // The homepage is the static redesign in public/v2. The other routes stay as Next pages.
  async rewrites() {
    return {
      beforeFiles: [{ source: "/", destination: "/v2/index.html" }],
      afterFiles: [],
      fallback: [],
    };
  },
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;
