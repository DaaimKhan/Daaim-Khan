import Link from "next/link";
import { getPublishedBlogs } from "../../lib/blog-data";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Blog",
  description: "Articles on web development, software engineering and building digital products.",
  alternates: { canonical: "/blog" }
};

const formatDate = (value) => value
  ? new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
  : "";

export default async function BlogPage() {
  const posts = await getPublishedBlogs();

  return (
    <main>
      <section>
        <div className="w">
          <p className="eyebrow">Blog</p>
          <h1>Notes on <span className="gt">web development</span></h1>
          <p className="mut sub">Practical notes, lessons and ideas from building websites and software.</p>
          {posts.length === 0 ? (
            <p className="mut sub">Articles are coming soon. Meanwhile, see my <Link href="/projects">projects</Link>.</p>
          ) : (
            <div className="sg">
              {posts.map((post) => (
                <Link key={post.id} href={"/blog/" + post.slug} className="sv">
                  {post.featured_image && <img src={post.featured_image} alt={post.title} loading="lazy" style={{ width: "100%", aspectRatio: "16 / 9", objectFit: "cover", borderRadius: 12, marginBottom: 18 }} />}
                  <p className="eyebrow">{post.category} {formatDate(post.published_at) ? " · " + formatDate(post.published_at) : ""}</p>
                  <h3>{post.title}</h3>
                  {post.excerpt && <p className="mut">{post.excerpt}</p>}
                  <span>Read article →</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
