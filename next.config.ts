import type { NextConfig } from "next";
const development = process.env.NODE_ENV === "development";
const policy = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  // Next embeds bootstrap scripts in static HTML. HMR also requires eval.
  "script-src 'self' 'unsafe-inline'" + (development ? " 'unsafe-eval'" : ""),
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.wikimedia.org https://images.unsplash.com https://*.openfreemap.org https://s3.amazonaws.com",
  "connect-src 'self' blob: https://*.openfreemap.org https://s3.amazonaws.com" +
    (development ? " ws: wss:" : ""),
  "worker-src 'self' blob:",
  // Stations can redirect to a different HTTPS audio host. Loopback is used for local audio tests.
  "media-src 'self' https: blob:" + (process.env.SITE_URL ? "" : " http://127.0.0.1:*"),
].join("; ");
const config: NextConfig = {
  poweredByHeader: false,
  outputFileTracingIncludes: { "/api/*": ["./data/locations/*.json"] },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: policy },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(self), payment=()",
          },
        ],
      },
      { source: "/api/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nosnippet" }] },
      {
        source: "/coverage.json",
        headers: [
          { key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" },
        ],
      },
    ];
  },
};
export default config;
