import { SITE } from "../lib/data";
import { getPublishedBlogs } from "../lib/blog-data";

export const dynamic = "force-dynamic";

const PAGES = ["", "/about", "/projects", "/services", "/blog", "/contact"];

export default async function sitemap() {
  const staticPages = PAGES.map((path) => ({
    url: SITE.url + path,
    lastModified: new Date()
  }));
  const blogs = await getPublishedBlogs();
  const blogPages = blogs.map((blog) => ({
    url: SITE.url + "/blog/" + blog.slug,
    lastModified: new Date(blog.updated_at || blog.published_at || blog.created_at)
  }));
  return [...staticPages, ...blogPages];
}
