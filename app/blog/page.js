import Link from "next/link";
import { createClient } from "@supabase/supabase-js";

export const revalidate = 60;

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  { auth: { persistSession: false } }
);

export const metadata = {
  title: "Blog | Mohd. Daaim Khan",
  description: "Insights, articles and notes on web development, technology and digital solutions.",
  alternates: { canonical: "https://daaimkhan.com/blog" }
};

export default async function BlogPage() {
  const { data: blogs, error } = await supabase
    .from("blogs")
    .select("id,title,slug,excerpt,featured_image,category,published_at")
    .eq("status", "published")
    .order("published_at", { ascending: false });

  if (error) console.error("Blog listing error:", error.message);

  return (
    <main className="mx-auto min-h-[60vh] max-w-6xl px-5 py-24">
      <div className="mb-12">
        <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-emerald-500">Blog</p>
        <h1 className="text-4xl font-bold leading-tight md:text-6xl">
          Notes on <span className="bg-gradient-to-r from-purple-500 to-emerald-500 bg-clip-text text-transparent">web development</span>
        </h1>
        <p className="mt-5 max-w-2xl text-gray-500">
          Articles, insights and practical experiences from my development journey.
        </p>
      </div>

      {blogs?.length ? (
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {blogs.map(blog => (
            <article key={blog.id} className="overflow-hidden rounded-2xl border border-gray-200/20">
              {blog.featured_image && (
                <Link href={`/blog/${blog.slug}`}>
                  <img src={blog.featured_image} alt={blog.title} className="h-56 w-full object-cover" />
                </Link>
              )}
              <div className="p-6">
                {blog.category && <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-emerald-500">{blog.category}</p>}
                <h2 className="text-xl font-bold">
                  <Link href={`/blog/${blog.slug}`} className="hover:text-emerald-500">{blog.title}</Link>
                </h2>
                <p className="mt-3 line-clamp-3 text-sm leading-7 text-gray-500">{blog.excerpt}</p>
                <p className="mt-5 text-xs text-gray-500">
                  {blog.published_at ? new Date(blog.published_at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : ""}
                </p>
                <Link href={`/blog/${blog.slug}`} className="mt-5 inline-block text-sm font-semibold text-emerald-500">
                  Read article →
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="border-t border-gray-200/20 py-10 text-gray-500">
          Articles are coming soon. Meanwhile, see my projects.
        </p>
      )}
    </main>
  );
}
