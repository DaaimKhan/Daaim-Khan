import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";

export const revalidate = 60;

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

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const blog = await getBlog(slug);

  if (!blog) return { title: "Blog not found | Mohd. Daaim Khan" };

  return {
    title: blog.seo_title || blog.title,
    description: blog.seo_description || blog.excerpt || blog.title,
    alternates: {
      canonical: `https://daaimkhan.com/blog/${blog.slug}`
    },
    openGraph: {
      title: blog.seo_title || blog.title,
      description: blog.seo_description || blog.excerpt || blog.title,
      url: `https://daaimkhan.com/blog/${blog.slug}`,
      type: "article",
      images: blog.featured_image ? [blog.featured_image] : []
    }
  };
}

export default async function BlogDetailPage({ params }) {
  const { slug } = await params;
  const blog = await getBlog(slug);

  if (!blog) notFound();

  return (
    <main className="mx-auto min-h-screen max-w-4xl px-5 py-20">
      <Link href="/blog" className="mb-10 inline-block text-sm text-emerald-500">
        ← Back to blog
      </Link>

      {blog.category && (
        <p className="mb-4 text-sm font-bold uppercase tracking-widest text-emerald-500">
          {blog.category}
        </p>
      )}

      <h1 className="text-4xl font-bold leading-tight md:text-6xl">{blog.title}</h1>

      <p className="mt-5 text-gray-500">
        {blog.published_at
          ? new Date(blog.published_at).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "long",
              year: "numeric"
            })
          : ""}
      </p>

      {blog.featured_image && (
        <img
          src={blog.featured_image}
          alt={blog.title}
          className="mt-10 max-h-[500px] w-full rounded-2xl object-cover"
        />
      )}

      {blog.excerpt && (
        <p className="mt-10 text-lg leading-8 text-gray-500">{blog.excerpt}</p>
      )}

      <article
        className="blog-content mt-10"
        dangerouslySetInnerHTML={{ __html: blog.content }}
      />

      {blog.tags?.length > 0 && (
        <div className="mt-12 flex flex-wrap gap-2">
          {blog.tags.map(tag => (
            <span key={tag} className="rounded-full border px-3 py-1 text-sm text-gray-500">
              #{tag}
            </span>
          ))}
        </div>
      )}
    </main>
  );
}
