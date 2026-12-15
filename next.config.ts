import type { NextConfig } from "next";

// Photos uploaded in the admin are stored in Supabase Storage once it is connected.
const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname : null;

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // 75 = the quick first version of each image, 100 = the full-quality one that replaces it
    // (see src/components/ui/SmartImage.tsx)
    qualities: [75, 100],
    remotePatterns: supabaseHost ? [{ protocol: "https", hostname: supabaseHost, pathname: "/storage/v1/object/public/**" }] : [],
  },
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
