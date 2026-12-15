import type { MetadataRoute } from "next";
import { withBasePath } from "@/lib/basePath";
import { SITE_URL } from "@/lib/siteUrl";

// As versões /mobile ficam de fora: repetem o conteúdo das páginas principais.
const ROUTES = [
  "/",
  "/geografico",
  "/mundo",
  "/brasil",
  "/russia",
  "/oriente-medio",
  "/eua",
  "/timeline",
  "/sources",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map((route) => ({
    url: new URL(withBasePath(route), SITE_URL).toString(),
  }));
}
