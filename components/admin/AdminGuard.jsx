"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminGuard({ children }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/blog-auth/session", { cache: "no-store" })
      .then((response) => response.json())
      .then((data) => {
        if (!active) return;
        if (!data.authenticated) router.replace("/admin/blog/login");
        else setReady(true);
      })
      .catch(() => router.replace("/admin/blog/login"));
    return () => { active = false; };
  }, [router]);

  if (!ready) return <div className="blog-loading">Checking admin access...</div>;
  return children;
}
