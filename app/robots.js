import { SITE } from "../lib/data";

export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" }, // block api
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}