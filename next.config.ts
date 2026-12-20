import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const aiOrigin = (() => {
  const raw = process.env.DECKVA_AI_URL?.trim() || "http://127.0.0.1:8000";
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `http://${raw}`;
  return withProtocol.replace(/\/$/, "");
})();

const nextConfig: NextConfig = {
  // The VPS has 2GB RAM. `next build` already compiled; the follow-up `tsc`
  // was OOM-killed (anon-rss ~1.3GB) and the deploy script reported "build failed".
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    qualities: [75, 100],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
    ],
  },
  serverExternalPackages: ["@huggingface/transformers", "onnxruntime-node"],
  // Preview tunnels (cloudflared) are a different origin than localhost.
  allowedDevOrigins: ["127.0.0.1", "*.trycloudflare.com"],
  async rewrites() {
    return [
      {
        source: "/mockups/:path*",
        destination: `${aiOrigin}/mockups/:path*`,
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/contact",
        destination: "/",
        permanent: false,
      },
      {
        source: "/docs",
        destination: "/help",
        permanent: false,
      },
      {
        source: "/docs/:slug",
        destination: "/help/:slug",
        permanent: false,
      },
      {
        source: "/",
        has: [{ type: "host", value: "www.deckva.by" }],
        destination: "https://deckva.by/",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.deckva.by" }],
        destination: "https://deckva.by/:path*",
        permanent: true,
      },
    ];
  },
  // The VPS sits in front of `next start`. Lighthouse measures uncompressed
  // HTML/CSS as render-blocking; gzip is worth more than the zlib listener warning.
  compress: true,
  experimental: {
    serverActions: {
      // Canvas saves embed image data URLs in slide JSON; keep headroom for
      // multi-slide carousels + upscaled backgrounds (truncation → Unterminated string).
      bodySizeLimit: "32mb",
    },
    // proxy.ts clones request bodies; default is 10mb and silently truncates
    // oversize Server Action POSTs (JSON.parse → Unterminated string ~10mb).
    proxyClientMaxBodySize: "32mb",
    optimizePackageImports: ["react-icons", "lucide-react", "motion"],
  },
};

export default withNextIntl(nextConfig);
