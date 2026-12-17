import { SITE } from "../lib/data";

// All public page urls
const PAGES = ["", "/about", "/projects", "/services", "/blog", "/contact"];

export default function sitemap() {
  return PAGES.map((path) => ({
    url: `${SITE.url}${path}`,
    lastModified: new Date(),
  }));
}