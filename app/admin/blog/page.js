"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AdminGuard from "../../../components/admin/AdminGuard";

function BlogDashboard() {
  const router = useRouter();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/blogs", { cache: "no-store" });
      const data = await response.json();
      if (response.status === 401) return router.replace("/admin/blog/login");
      if (!response.ok) throw new Error(data.error || "Unable to load articles.");
      setBlogs(data.blogs || []);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => { load(); }, [load]);

  const logout = async () => {
    await fetch("/api/admin/blog-auth/logout", { method: "POST" });
    router.replace("/admin/blog/login");
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this article permanently?")) return;
    const response = await fetch("/api/admin/blogs/" + id, { method: "DELETE" });
    const data = await response.json();
    if (!response.ok) return setError(data.error || "Delete failed.");
    setBlogs((current) => current.filter((blog) => blog.id !== id));
  };

  return (
    <main className="blog-admin-wrap">
      <div className="blog-admin-top">
        <div><p className="eyebrow">Private CMS</p><h1>Blog dashboard</h1><p className="mut">Create, edit and publish website articles.</p></div>
        <div className="blog-admin-actions"><Link className="blog-button" href="/admin/blog/create">Create article</Link><button className="blog-button secondary" onClick={logout}>Sign out</button></div>
      </div>
      {error && <p className="blog-error">{error}</p>}
      {loading ? <div className="blog-loading">Loading articles...</div> : blogs.length === 0 ? <div className="blog-panel blog-empty">No articles yet. Create your first blog post.</div> : (
        <div className="blog-table-wrap"><table className="blog-table"><thead><tr><th>Article</th><th>Status</th><th>Updated</th><th>Actions</th></tr></thead><tbody>
          {blogs.map((blog) => <tr key={blog.id}><td><strong>{blog.title}</strong><div className="mut">/blog/{blog.slug}</div></td><td><span className={"blog-status " + blog.status}>{blog.status}</span></td><td>{new Date(blog.updated_at).toLocaleDateString("en-IN")}</td><td><div className="blog-table-actions"><Link href={"/admin/blog/edit/" + blog.id}>Edit</Link>{blog.status === "published" && <Link href={"/blog/" + blog.slug} target="_blank">View</Link>}<button onClick={() => remove(blog.id)}>Delete</button></div></td></tr>)}
        </tbody></table></div>
      )}
    </main>
  );
}

export default function BlogAdminPage() {
  return <AdminGuard><BlogDashboard /></AdminGuard>;
}
