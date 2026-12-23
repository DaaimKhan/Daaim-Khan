"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import BlogEditor from "@/components/admin/BlogEditor";

export default function CreateBlogPage() {
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) router.replace("/admin/blog");
    });
  }, [router]);

  const saveBlog = async payload => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error("Please login first.");

    const response = await fetch("/api/admin/blogs", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`
      },
      body: JSON.stringify(payload)
    });

    const result = await response.json();
    if (!response.ok) throw new Error(result.error);

    router.push("/admin/blog");
  };

  return (
    <main className="mx-auto max-w-5xl px-5 py-10">
      <Link href="/admin/blog" className="mb-6 inline-block text-sm text-gray-500">← Back to dashboard</Link>
      <h1 className="mb-8 text-3xl font-bold">Create New Blog</h1>
      <BlogEditor onSave={saveBlog} />
    </main>
  );
}
