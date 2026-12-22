"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import BlogEditor from "@/components/admin/BlogEditor";

export default function EditBlogPage() {
  const { id } = useParams();
  const router = useRouter();
  const [blog, setBlog] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.replace("/admin/blog");
        return;
      }

      const response = await fetch(`/api/admin/blogs?id=${encodeURIComponent(id)}`, {
        headers: { Authorization: `Bearer ${session.access_token}` },
        cache: "no-store"
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error);

      if (active) setBlog(result.data);
    }

    load().catch(err => setError(err.message));
    return () => { active = false; };
  }, [id, router]);

  const saveBlog = async payload => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error("Please login again.");

    const response = await fetch("/api/admin/blogs", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`
      },
      body: JSON.stringify({ id, ...payload })
    });

    const result = await response.json();
    if (!response.ok) throw new Error(result.error);

    router.push("/admin/blog");
  };

  return (
    <main className="mx-auto max-w-5xl px-5 py-10">
      <Link href="/admin/blog" className="mb-6 inline-block text-sm text-gray-500">← Back to dashboard</Link>
      <h1 className="mb-8 text-3xl font-bold">Edit Blog</h1>
      {error && <p className="text-red-600">{error}</p>}
      {!blog && !error && <p>Loading blog...</p>}
      {blog && <BlogEditor initialData={blog} onSave={saveBlog} />}
    </main>
  );
}
