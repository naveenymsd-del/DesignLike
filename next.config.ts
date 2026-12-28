import type { NextConfig } from "next";

const supabaseOrigin = (() => {
  try {
    return process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin : "";
  } catch {
    return "";
  }
})();

/**
 * Content Security Policy. PayPal's checkout SDK needs its script/frame/connect
 * origins; Supabase needs connect for the browser client. Razorpay Checkout.js
 * (INR subscriptions, loaded only by the pricing page's Pro card) needs its
 * script from checkout.razorpay.com (which pulls assets from cdn.razorpay.com),
 * its checkout iframe on api.razorpay.com, and XHR to api.razorpay.com and
 * lumberjack.razorpay.com (Razorpay's checkout telemetry). 'unsafe-inline' for
 * scripts is required by Next's inline bootstrap without nonces; move to a
 * nonce-based policy (docs: guides/content-security-policy) if you need stricter.
 */
const razorpay = {
  script: "https://checkout.razorpay.com https://cdn.razorpay.com",
  frame: "https://api.razorpay.com https://checkout.razorpay.com",
  connect: "https://api.razorpay.com https://lumberjack.razorpay.com https://checkout.razorpay.com",
  img: "https://cdn.razorpay.com",
};

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://www.paypal.com https://*.paypal.com ${razorpay.script}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.paypal.com https://*.paypalobjects.com " + razorpay.img + (supabaseOrigin ? ` ${supabaseOrigin}` : ""),
  "font-src 'self' data:",
  `connect-src 'self' https://*.paypal.com ${razorpay.connect}${supabaseOrigin ? ` ${supabaseOrigin} ${supabaseOrigin.replace("https://", "wss://")}` : ""}`,
  `frame-src 'self' https://www.paypal.com https://*.paypal.com ${razorpay.frame} https: http:`,
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://www.paypal.com",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: process.env.NODE_ENV === "production" ? csp : csp.replace("script-src 'self'", "script-src 'self' 'unsafe-eval'") },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(self \"https://www.paypal.com\" \"https://api.razorpay.com\")" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // Paid source packs are read from disk by the download route only (never under public/).
  outputFileTracingIncludes: {
    "/api/resources/*/download": ["./private/packs/**/*"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/(dashboard|creator|admin|checkout)/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
};

export default nextConfig;
