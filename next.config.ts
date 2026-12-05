import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Short policy links (/returns etc.) go to the pages under /policies.
  async redirects() {
    return ["shipping", "returns", "terms", "privacy"].map((slug) => ({
      source: `/${slug}`,
      destination: `/policies/${slug}`,
      permanent: true,
    }));
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
