import Image from "next/image";
import Link from "next/link";
import { getBlogs, SITE_URL } from "../../lib/blogs";

export const dynamic = "force-dynamic";

const SITE = SITE_URL;
const TITLE = "Tech Blog";
const DESC = "Technical articles by Mohd. Daaim Khan on development, databases, system design and real fixes from projects.";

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
        <p className="eyebrow">Blogs</p>
        <h1>Ideas that <span className="gt">ship</span></h1>
        <p className="bl-intro">Technical articles on development, databases, system design and the fixes I find along the way.</p>
      </header>

      {blogs.length ? (
        <ul className="bl-list">
          {blogs.map((blog, i) => (
            <li key={blog.id}>
              <article className="bl-post">
                {blog.featured_image && (
                  <div className="bl-media">
                    <Image
                      src={blog.featured_image}
                      alt={blog.title}
                      fill
                      sizes="(max-width: 700px) 92vw, (max-width: 980px) 46vw, 390px"
                      loading={i < 3 ? "eager" : "lazy"}
                      fetchPriority={i < 3 ? "high" : "auto"}
                      quality={60}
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