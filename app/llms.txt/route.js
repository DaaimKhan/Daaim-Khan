import { getBlogs, SITE_URL as SITE } from "../../lib/blogs";

export const revalidate = 3600;

export async function GET() {
  const data = await getBlogs();

  const posts = data.map(b => `- [${b.title}](${SITE}/blog/${b.slug}): ${(b.excerpt ?? "").replace(/\s+/g, " ")}`);
  const text = [
    "# Mohd. Daaim Khan",
    "",
    "> Full stack web developer in Delhi, building websites and custom platforms.",
    "",
    "## Pages",
    "",
    `- [Home](${SITE}/): About, projects, services and contact`,
    `- [Blog](${SITE}/blog): Web development articles`,
    "",
    "## Articles",
    "",
    ...posts,
    ""
  ].join("\n");

  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}