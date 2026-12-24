import type { MetadataRoute } from "next";
import { site } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/dashboard", "/creator", "/admin", "/checkout", "/api/", "/auth/", "/sign-in", "/sign-up", "/reset-password", "/forgot-password", "/report"] }],
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
