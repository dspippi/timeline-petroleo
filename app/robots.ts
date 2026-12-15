import type { MetadataRoute } from "next";
import { withBasePath } from "@/lib/basePath";
import { SITE_URL } from "@/lib/siteUrl";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [withBasePath("/admin"), withBasePath("/api/")],
    },
    sitemap: new URL(withBasePath("/sitemap.xml"), SITE_URL).toString(),
  };
}
