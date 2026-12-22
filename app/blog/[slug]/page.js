import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedBlogBySlug } from "../../../lib/blog-data";

export const dynamic = "force-dynamic";

const formatDate = (value) => value
  ? new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
  : "";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getPublishedBlogBySlug(slug);
  if (!post) return { title: "Article not found", robots: { index: false, follow: false } };
  return {
    title: post.seo_title || post.title,
    description: post.seo_description || post.excerpt || undefined,
    alternates: { canonical: "/blog/" + post.slug },
    openGraph: {
      type: "article",
      title: post.seo_title || post.title,
      description: post.seo_description || post.excerpt || undefined,
      url: "/blog/" + post.slug,
      publishedTime: post.published_at || undefined,
      images: post.featured_image ? [post.featured_image] : undefined
    },
    twitter: {
      card: post.featured_image ? "summary_large_image" : "summary",
      title: post.seo_title || post.title,
      description: post.seo_description || post.excerpt || undefined,
      images: post.featured_image ? [post.featured_image] : undefined
    }
  };
}

export default async function BlogArticlePage({ params }) {
  const { slug } = await params;
  const post = await getPublishedBlogBySlug(slug);
  if (!post) notFound();

  const schema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.seo_description || post.excerpt,
    datePublished: post.published_at,
    dateModified: post.updated_at,
    mainEntityOfPage: "https://daaimkhan.com/blog/" + post.slug,
    author: { "@type": "Person", name: "Mohd. Daaim Khan", url: "https://daaimkhan.com" },
    image: post.featured_image ? [post.featured_image] : undefined
  };

  return (
    <main>
      <article>
        <section>
          <div className="w" style={{ maxWidth: 860 }}>
            <Link href="/blog" className="mut">← All articles</Link>
            <p className="eyebrow" style={{ marginTop: 30 }}>{post.category} · {formatDate(post.published_at)}</p>
            <h1>{post.title}</h1>
            {post.excerpt && <p className="mut sub" style={{ fontSize: "1.15rem", marginTop: 18 }}>{post.excerpt}</p>}
            {post.featured_image && <img src={post.featured_image} alt={post.title} fetchPriority="high" style={{ width: "100%", aspectRatio: "16 / 9", objectFit: "cover", borderRadius: 20, marginTop: 34 }} />}
            <div className="blog-article-content" dangerouslySetInnerHTML={{ __html: post.content }} />
            {Array.isArray(post.tags) && post.tags.length > 0 && <div className="chips">{post.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>}
            <div style={{ marginTop: 48, paddingTop: 24, borderTop: "1px solid var(--bd)" }}><Link href="/blog" className="lnk">← Back to all articles</Link></div>
          </div>
        </section>
      </article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    </main>
  );
}
