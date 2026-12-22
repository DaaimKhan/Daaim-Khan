"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import AdminGuard from "../../../../../components/admin/AdminGuard";
import BlogForm from "../../../../../components/admin/BlogForm";

function EditBlogContent() {
  const params = useParams();
  const router = useRouter();
  const [blog, setBlog] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/admin/blogs/" + params.id, { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Unable to load article.");
        if (active) setBlog(data.blog);
      })
      .catch((loadError) => { if (active) setError(loadError.message); });
    return () => { active = false; };
  }, [params.id]);

  return <main className="blog-admin-wrap"><div className="blog-admin-top"><div><p className="eyebrow">Edit article</p><h1>Update blog</h1></div><Link className="blog-button secondary" href="/admin/blog">Back to dashboard</Link></div>{error ? <p className="blog-error">{error}</p> : !blog ? <div className="blog-loading">Loading article...</div> : <div className="blog-panel"><BlogForm key={blog.id} initialData={blog} /></div>}</main>;
}

export default function EditBlogPage() {
  return <AdminGuard><EditBlogContent /></AdminGuard>;
}
