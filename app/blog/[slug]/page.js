import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  { auth: { persistSession: false } }
);

async function getBlog(slug) {
  const { data, error } = await supabase
    .from("blogs")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .single();

  if (error) return null;
  return data;
}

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
    year: "numeric"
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
    <main className="min-h-screen px-5 pb-20 pt-10">
      <div className="mx-auto max-w-6xl">

        <Link
          href="/blog"
          className="mb-8 inline-flex items-center gap-2 text-sm text-emerald-500 transition hover:text-emerald-400"
        >
          <span aria-hidden="true">←</span> Back to blog
        </Link>

        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-12">

          <article className="min-w-0">

            {blog.category && (
              <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-emerald-500">
                {blog.category}
              </p>
            )}

            <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              {blog.title}
            </h1>

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-500">
              <span>Mohd. Daaim Khan</span>
              <span aria-hidden="true">•</span>
              <time dateTime={blog.published_at || undefined}>
                {formatDate(blog.published_at)}
              </time>
            </div>

            {blog.featured_image && (
              <div className="relative mt-8 aspect-[16/9] w-full overflow-hidden rounded-xl border border-white/10 bg-white/5">
                <img
                  src={blog.featured_image}
                  alt={blog.title}
                  className="h-full w-full object-cover"
                  fetchPriority="high"
                />
              </div>
            )}

            {blog.excerpt && (
              <p className="mt-7 border-l-2 border-emerald-500 pl-5 text-base leading-8 text-gray-500 sm:text-lg">
                {blog.excerpt}
              </p>
            )}

            <div
              className="blog-content mt-9 min-w-0"
              dangerouslySetInnerHTML={{ __html: blog.content || "" }}
            />

            {blog.tags?.length > 0 && (
              <div className="mt-12 flex flex-wrap gap-2 border-t border-white/10 pt-7">
                {blog.tags.map(tag => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/15 px-3 py-1.5 text-xs text-gray-400 transition hover:border-emerald-500 hover:text-emerald-500"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

          </article>

          <aside className="min-w-0 space-y-6 lg:sticky lg:top-24">

            <section className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
              <p className="mb-5 text-xs font-bold uppercase tracking-[0.18em] text-emerald-500">
                About the author
              </p>

              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-emerald-500 text-lg font-bold text-white">
                  DK
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="whitespace-nowrap text-[15px] font-semibold tracking-tight">
                    Mohd. Daaim Khan
                  </h2>
                  <p className="mt-1 text-xs text-gray-500">
                    Software Developer
                  </p>
                </div>
              </div>

              <p className="mt-5 text-sm leading-7 text-gray-500">
                Full stack web developer in Delhi, building websites and custom digital solutions that help businesses grow.
              </p>

              <Link
                href="/about"
                className="mt-5 inline-flex text-sm font-semibold text-emerald-500 transition hover:text-emerald-400"
              >
                More about me →
              </Link>
            </section>

            <section className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
              <p className="mb-5 text-xs font-bold uppercase tracking-[0.18em] text-emerald-500">
                Related articles
              </p>

              {relatedBlogs.length > 0 ? (
                <div className="space-y-5">
                  {relatedBlogs.map((item, index) => (
                    <div key={item.id}>
                      {index > 0 && (
                        <div className="mb-5 border-t border-white/10" />
                      )}

                      <Link
                        href={`/blog/${item.slug}`}
                        className="group block"
                      >
                        {item.category && (
                          <span className="mb-2 block text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                            {item.category}
                          </span>
                        )}

                        <h3 className="text-sm font-semibold leading-6 transition group-hover:text-emerald-500">
                          {item.title}
                        </h3>

                        <time className="mt-2 block text-xs text-gray-500">
                          {formatDate(item.published_at)}
                        </time>
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm leading-7 text-gray-500">
                  More articles are coming soon.
                </p>
              )}

              <Link
                href="/blog"
                className="mt-6 inline-flex text-sm font-semibold text-emerald-500 transition hover:text-emerald-400"
              >
                Explore all articles →
              </Link>
            </section>

            <section className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.04] p-6">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-500">
                Have a project in mind?
              </p>

              <h2 className="mt-3 text-xl font-bold leading-snug">
                Let's build something meaningful.
              </h2>

              <p className="mt-3 text-sm leading-7 text-gray-500">
                Have an idea or need a digital solution? Let's connect and discuss it.
              </p>

              <Link
                href="/contact"
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600"
              >
                Get in touch →
              </Link>
            </section>

          </aside>

        </div>
      </div>
    </main>
  );
}
