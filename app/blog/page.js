import Image from "next/image";
import Link from "next/link";
import { getBlogs, SITE_URL } from "../../lib/blogs";

export const revalidate = 300;

const SITE = SITE_URL;
const TITLE = "Web Development Blog";
const DESC = "Practical web development articles by Mohd. Daaim Khan: system design, Supabase, PHP, Laravel, React and real fixes from live projects.";

export async function generateMetadata() {
  const [latest] = await getBlogs();
  const images = latest?.featured_image ? [latest.featured_image] : undefined;
  return {
    title: TITLE,
    description: DESC,
    alternates: { canonical: `${SITE}/blog` },
    robots: { index: true, follow: true, "max-image-preview": "large" },
    openGraph: { type: "website", url: `${SITE}/blog`, title: TITLE, description: DESC, siteName: "Mohd. Daaim Khan", locale: "en_IN", images },
    twitter: { card: "summary_large_image", title: TITLE, description: DESC, images }
  };
}

const formatDate = date =>
  new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

// Supabase ke alawa kisi host ki image ho to page crash na ho
const isSupabase = src => /^https:\/\/[^/.]+\.supabase\.co\/storage\/v1\/object\/public\//.test(src);

export default async function BlogPage() {
  const blogs = await getBlogs();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${SITE}/blog`,
        url: `${SITE}/blog`,
        name: TITLE,
        description: DESC,
        inLanguage: "en-IN",
        author: { "@type": "Person", name: "Mohd. Daaim Khan", url: SITE },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: blogs.map((b, i) => ({ "@type": "ListItem", position: i + 1, name: b.title, url: `${SITE}/blog/${b.slug}` }))
        }
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE}/blog` }
        ]
      }
    ]
  };

  return (
    <main className="w bl">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <header className="bl-head">
        <h1>Notes on <span className="gt">web development</span></h1>
        <p>Articles, insights and practical experiences from my development journey.</p>
      </header>

      {blogs.length ? (
        <ul className="bl-list">
          {blogs.map((blog, i) => (
            <li key={blog.id}>
              <article className={`bl-post${i === 0 ? " bl-first" : ""}${blog.featured_image ? "" : " bl-noimg"}`}>
                {blog.featured_image && (
                  <div className="bl-media">
                    <Image
                      src={blog.featured_image}
                      alt={blog.title}
                      fill
                      sizes={i === 0 ? "(max-width: 760px) 92vw, 660px" : "(max-width: 760px) 92vw, 380px"}
                      loading={i === 0 ? "eager" : "lazy"}
                      fetchPriority={i === 0 ? "high" : "auto"}
                      unoptimized={!isSupabase(blog.featured_image)}
                    />
                  </div>
                )}
                <div className="bl-body">
                  <p className="bl-meta">
                    {blog.category && <span className="bl-cat">{blog.category}</span>}
                    {blog.published_at && <time dateTime={blog.published_at}>{formatDate(blog.published_at)}</time>}
                  </p>
                  <h2><Link href={`/blog/${blog.slug}`}>{blog.title}</Link></h2>
                  <p className="bl-excerpt">{blog.excerpt}</p>
                  <span className="bl-more" aria-hidden="true">Read article</span>
                </div>
              </article>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mut">Articles are coming soon. Meanwhile, see my <Link href="/#projects">projects</Link>.</p>
      )}
    </main>
  );
}