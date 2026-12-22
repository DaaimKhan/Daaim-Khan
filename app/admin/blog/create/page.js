"use client";

import Link from "next/link";
import AdminGuard from "../../../../components/admin/AdminGuard";
import BlogForm from "../../../../components/admin/BlogForm";

export default function CreateBlogPage() {
  return <AdminGuard><main className="blog-admin-wrap"><div className="blog-admin-top"><div><p className="eyebrow">New article</p><h1>Create blog</h1></div><Link className="blog-button secondary" href="/admin/blog">Back to dashboard</Link></div><div className="blog-panel"><BlogForm /></div></main></AdminGuard>;
}
