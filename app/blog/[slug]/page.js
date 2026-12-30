import { cache } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  { auth: { persistSession: false } }
);

const getBlog = cache(async function (slug) {
  const { data, error } = await supabase
    .from("blogs")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .single();

  if (error) return null;
  return data;
});

async function getRelatedBlogs(blog) {
  const baseQuery = () => supabase
    .from("blogs")
    .select("id,title,slug,category,published_at")
    .eq("status", "published")
    .neq("id", blog.id)
    .order("published_at", { ascending: false })
    .limit(3);

  if (blog.category) {
    const { data } = await baseQuery().eq("category", blog.category);
    if (data?.length) return data;
  }

  const { data } = await baseQuery();
  return data || [];
}

function formatDate(date) {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata"
  });
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const blog = await getBlog(slug);

  if (!blog) return { title: "Blog not found" };

  const title = blog.seo_title || blog.title;
  const description = blog.seo_description || blog.excerpt || blog.title;

  return {
    title,
    description,
    alternates: {
      canonical: `https://daaimkhan.com/blog/${blog.slug}`
    },
    openGraph: {
      title,
      description,
      url: `https://daaimkhan.com/blog/${blog.slug}`,
      type: "article",
      images: blog.featured_image ? [blog.featured_image] : []
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: blog.featured_image ? [blog.featured_image] : []
    }
  };
}

export default async function BlogDetailPage({ params }) {
  const { slug } = await params;
  const blog = await getBlog(slug);

  if (!blog) notFound();

  const relatedBlogs = await getRelatedBlogs(blog);

  return (
    <main className="bp">
      <div className="w">
        <Link href="/blog" className="bp-back">
          <span aria-hidden="true">←</span> Back to blog
        </Link>

        <div className="bp-grid">
          <article className="bp-article">
            {blog.category && <p className="eyebrow">{blog.category}</p>}

            <h1 className="bp-title">{blog.title}</h1>

            <div className="bp-meta">
              <span>Mohd. Daaim Khan</span>
              <span aria-hidden="true">•</span>
              <time dateTime={blog.published_at || undefined}>
                {formatDate(blog.published_at)}
              </time>
            </div>

            {blog.featured_image && (
              <div className="bp-cover">
                <img src={blog.featured_image} alt={blog.title} fetchPriority="high" />
              </div>
            )}

            {blog.excerpt && <p className="bp-excerpt">{blog.excerpt}</p>}

            <div
              className="blog-content"
              dangerouslySetInnerHTML={{ __html: blog.content || "" }}
            />

            {blog.tags?.length > 0 && (
              <div className="bp-tags">
                {blog.tags.map(tag => (
                  <span key={tag}>#{tag}</span>
                ))}
              </div>
            )}
          </article>

          <aside className="bp-side">
            <div className="bp-card">
              <p className="bp-label">About the author</p>

              <div className="bp-author">
                <div className="bp-avatar">DK</div>
                <div>
                  <h2>Mohd. Daaim Khan</h2>
                  <p>Software Developer</p>
                </div>
              </div>

              <p className="bp-text">
                Full stack web developer in Delhi, building websites and custom digital solutions that help businesses grow.
              </p>

              <Link href="/about" className="bp-link">More about me →</Link>
            </div>

            <div className="bp-card">
              <p className="bp-label">Related articles</p>

              {relatedBlogs.length > 0 ? (
                <div className="bp-related">
                  {relatedBlogs.map(item => (
                    <Link key={item.id} href={`/blog/${item.slug}`}>
                      {item.category && <span className="bp-cat">{item.category}</span>}
                      <h3>{item.title}</h3>
                      <time className="bp-date" dateTime={item.published_at || undefined}>
                        {formatDate(item.published_at)}
                      </time>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="bp-text">More articles are coming soon.</p>
              )}

              <Link href="/blog" className="bp-link">Explore all articles →</Link>
            </div>

            <div className="bp-card bp-cta">
              <p className="bp-label">Have a project in mind?</p>
              <h2>Let&apos;s build something meaningful.</h2>
              <p className="bp-text">
                Have an idea or need a digital solution? Let&apos;s connect and discuss it.
              </p>
              <Link href="/contact" className="btn p">Get in touch →</Link>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}