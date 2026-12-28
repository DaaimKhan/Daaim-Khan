import { SITE, projectGroups } from "../lib/data";
import { getBlogs } from "../lib/blogs";

export const revalidate = 300;

// All public page urls
const PAGES = ["", "/about", "/projects", "/services", "/blog", "/contact"];

export default async function sitemap() {
  const blogs = await getBlogs();

  return [
    ...PAGES.map((path) => ({ url: `${SITE.url}${path}` })),
    ...projectGroups.map((g) => ({ url: `${SITE.url}/projects/${g.slug}` })),
    ...blogs.map((b) => ({
      url: `${SITE.url}/blog/${b.slug}`,
      lastModified: b.updated_at || b.published_at || undefined,
    }))
  ];
}