"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function AdminBlogPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [blogs, setBlogs] = useState([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBlogs = async session => {
    const response = await fetch("/api/admin/blogs", {
      headers: { Authorization: `Bearer ${session.access_token}` },
      cache: "no-store"
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error);
    setBlogs(result.data || []);
  };

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      if (data.session) {
        setUser(data.session.user);
        try {
          await loadBlogs(data.session);
        } catch (err) {
          setError(err.message);
        }
      }
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(async (_, session) => {
      if (!active) return;
      setUser(session?.user || null);
      if (session) {
        try {
          await loadBlogs(session);
        } catch (err) {
          setError(err.message);
        }
      } else {
        setBlogs([]);
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const login = async e => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setUser(data.user);
    try {
      await loadBlogs(data.session);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setBlogs([]);
  };

  const deleteBlog = async id => {
    if (!window.confirm("Are you sure you want to delete this blog?")) return;

    const { data: { session } } = await supabase.auth.getSession();
    const response = await fetch("/api/admin/blogs", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`
      },
      body: JSON.stringify({ id })
    });

    const result = await response.json();
    if (!response.ok) {
      setError(result.error);
      return;
    }

    setBlogs(current => current.filter(blog => blog.id !== id));
  };

  if (loading) return <main className="mx-auto max-w-6xl p-8">Loading...</main>;

  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
        <form onSubmit={login} className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
          <h1 className="mb-2 text-2xl font-bold">Blog Admin</h1>
          <p className="mb-6 text-sm text-gray-500">Sign in to manage your blogs.</p>
          {error && <p className="mb-4 text-sm text-red-600">{error}</p>}
          <input
            type="email"
            required
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="Email address"
            className="mb-4 w-full rounded-lg border p-3"
          />
          <input
            type="password"
            required
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Password"
            className="mb-5 w-full rounded-lg border p-3"
          />
          <button disabled={loading} className="w-full rounded-lg bg-black p-3 font-semibold text-white">
            Sign in
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-5 py-12">
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Blog Dashboard</h1>
          <p className="mt-2 text-gray-500">{user.email}</p>
        </div>
        <div className="flex gap-3">
          <Link href="/admin/blog/create" className="rounded-lg bg-black px-5 py-3 text-white">
            + Create Blog
          </Link>
          <button onClick={logout} className="rounded-lg border px-5 py-3">Logout</button>
        </div>
      </div>

      {error && <p className="mb-5 text-red-600">{error}</p>}

      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-4">Title</th>
              <th className="p-4">Category</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {blogs.map(blog => (
              <tr key={blog.id} className="border-t">
                <td className="p-4 font-medium">{blog.title}</td>
                <td className="p-4">{blog.category || "-"}</td>
                <td className="p-4">
                  <span className={blog.status === "published" ? "text-green-600" : "text-orange-600"}>
                    {blog.status}
                  </span>
                </td>
                <td className="p-4">
                  <div className="flex gap-4">
                    <Link href={`/admin/blog/edit/${blog.id}`} className="text-blue-600">Edit</Link>
                    <button onClick={() => deleteBlog(blog.id)} className="text-red-600">Delete</button>
                    {blog.status === "published" && (
                      <Link href={`/blog/${blog.slug}`} target="_blank" className="text-gray-600">View</Link>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {!blogs.length && (
              <tr><td colSpan="4" className="p-8 text-center text-gray-500">No blogs created yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
