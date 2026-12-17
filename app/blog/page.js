import Link from "next/link";

// Page SEO
export const metadata = {
  title: "Blog",
  description:
    "Articles on web development, PHP, CodeIgniter, React and building business websites.",
  alternates: { canonical: "/blog" },
};

// Add posts here: { title, desc, date, slug }
const posts = [];

export default function BlogPage() {
  return (
    <main>
      <section>
        <div className="w">
          <p className="eyebrow">Blog</p>
          <h1>
            Notes on <span className="gt">web development</span>
          </h1>

          {/* Empty state */}
          {posts.length === 0 && (
            <p className="mut sub">
              Articles are coming soon. Meanwhile, see my{" "}
              <Link href="/projects">projects</Link>.
            </p>
          )}

          {/* Posts list */}
          <div className="sg">
            {posts.map((p) => (
              <Link key={p.slug} href={`/blog/${p.slug}`} className="sv">
                <p className="eyebrow">{p.date}</p>
                <h3>{p.title}</h3>
                <p className="mut">{p.desc}</p>
                <span>Read article →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}