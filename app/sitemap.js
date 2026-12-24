import { SITE } from "../lib/data";
import { getBlogs } from "../lib/blogs";

export const revalidate = 300;

// All public page urls
const PAGES = ["", "/about", "/projects", "/services", "/blog", "/contact"];

export default async function sitemap() {
  const blogs = await getBlogs();

  return [
    ...PAGES.map((path) => ({ url: `${SITE.url}${path}` })),
    ...blogs.map((b) => ({
      url: `${SITE.url}/blog/${b.slug}`,
      lastModified: b.published_at || undefined,
    })),
  ];
}