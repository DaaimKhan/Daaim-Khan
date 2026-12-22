import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextResponse } from "next/server";
import { verifyBlogSession } from "../../../../../lib/blog-auth";

export const runtime = "nodejs";

const config = () => {
  const { env } = getCloudflareContext();
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) throw new Error("Supabase server credentials are missing.");
  return { url: env.SUPABASE_URL.replace(/\/$/, ""), key: env.SUPABASE_SERVICE_ROLE_KEY };
};

const callSupabase = async (path, options = {}) => {
  const { url, key } = config();
  return fetch(url + "/rest/v1/" + path, {
    ...options,
    headers: { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json", ...(options.headers || {}) },
    cache: "no-store"
  });
};

const isAuthorized = async (request) => {
  const { env } = getCloudflareContext();
  return verifyBlogSession(request, env.BLOG_SESSION_SECRET);
};

export async function GET(request, { params }) {
  if (!(await isAuthorized(request))) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  try {
    const { id } = await params;
    const response = await callSupabase("blogs?id=eq." + encodeURIComponent(id) + "&select=*&limit=1");
    const data = await response.json();
    if (!response.ok) return NextResponse.json({ error: "Unable to load blog." }, { status: 500 });
    if (!data.length) return NextResponse.json({ error: "Blog not found." }, { status: 404 });
    return NextResponse.json({ blog: data[0] });
  } catch (error) {
    console.error("Blog read error:", error);
    return NextResponse.json({ error: "Unable to load blog." }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  if (!(await isAuthorized(request))) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  try {
    const { id } = await params;
    const body = await request.json();
    const fields = {};
    const stringFields = ["title", "excerpt", "content", "category", "featured_image", "seo_title", "seo_description"];
    for (const field of stringFields) if (typeof body[field] === "string") fields[field] = body[field].trim();
    if (typeof body.slug === "string") fields.slug = body.slug.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 160);
    if (Array.isArray(body.tags)) fields.tags = body.tags.map((tag) => String(tag).trim().slice(0, 40)).filter(Boolean).slice(0, 10);
    if (body.status === "draft" || body.status === "published") {
      fields.status = body.status;
      if (body.status === "published") fields.published_at = new Date().toISOString();
    }
    fields.updated_at = new Date().toISOString();
    if (!fields.title || !fields.slug || !fields.content) {
      const currentResponse = await callSupabase("blogs?id=eq." + encodeURIComponent(id) + "&select=title,slug,content&limit=1");
      const current = await currentResponse.json();
      if (!currentResponse.ok || !current.length) return NextResponse.json({ error: "Blog not found." }, { status: 404 });
      if (!fields.title) fields.title = current[0].title;
      if (!fields.slug) fields.slug = current[0].slug;
      if (!fields.content) fields.content = current[0].content;
    }
    const response = await callSupabase("blogs?id=eq." + encodeURIComponent(id), {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(fields)
    });
    const data = await response.json();
    if (!response.ok) return NextResponse.json({ error: response.status === 409 ? "This blog URL already exists." : "Unable to update blog.", detail: data }, { status: response.status === 409 ? 409 : 500 });
    if (!data.length) return NextResponse.json({ error: "Blog not found." }, { status: 404 });
    return NextResponse.json({ blog: data[0] });
  } catch (error) {
    console.error("Blog update error:", error);
    return NextResponse.json({ error: "Unable to update blog." }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  if (!(await isAuthorized(request))) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  try {
    const { id } = await params;
    const response = await callSupabase("blogs?id=eq." + encodeURIComponent(id), { method: "DELETE", headers: { Prefer: "return=minimal" } });
    if (!response.ok) return NextResponse.json({ error: "Unable to delete blog." }, { status: 500 });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Blog delete error:", error);
    return NextResponse.json({ error: "Unable to delete blog." }, { status: 500 });
  }
}
