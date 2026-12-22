"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function BlogAdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/admin/blog-auth/session", { cache: "no-store" })
      .then((response) => response.json())
      .then((data) => { if (data.authenticated) router.replace("/admin/blog"); })
      .catch(() => {});
  }, [router]);

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/blog-auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Login failed.");
      router.replace("/admin/blog");
      router.refresh();
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="blog-admin-wrap">
      <section className="blog-login-card">
        <p className="eyebrow">Private dashboard</p>
        <h1>Blog administration</h1>
        <p className="mut">Sign in to manage your articles.</p>
        <form onSubmit={submit}>
          <label>Admin password<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
          {error && <p className="blog-error">{error}</p>}
          <button className="blog-button" type="submit" disabled={loading}>{loading ? "Signing in..." : "Sign in"}</button>
        </form>
      </section>
    </main>
  );
}
