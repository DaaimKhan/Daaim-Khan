import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextResponse } from "next/server";
import { verifyBlogSession } from "../../../../lib/blog-auth";

export const runtime = "nodejs";

const jsonHeaders = { "Content-Type": "application/json" };
const getConfig = () => {
  const { env } = getCloudflareContext();
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) throw new Error("Supabase server credentials are missing.");
  return { url: env.SUPABASE_URL.replace(/\/$/, ""), key: env.SUPABASE_SERVICE_ROLE_KEY };
};

const supabaseRequest = async (path, options = {}) => {
  const { url, key } = getConfig();
  return fetch(url + "/rest/v1/" + path, {
    ...options,
    headers: {
      apikey: key,
      Authorization: "Bearer " + key,
      ...jsonHeaders,
      ...(options.headers || {})
    },
    cache: "no-store"
  });
};

const clean = (value, max) => typeof value === "string" ? value.trim().slice(0, max) : "";
const slugify = (value) => value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 160);

export async function GET(request) {
  const { env } = getCloudflareContext();
  if (!(await verifyBlogSession(request, env.BLOG_SESSION_SECRET))) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  try {
    const response = await supabaseRequest("blogs?select=*&order=created_at.desc");
    const data = await response.json();
    if (!response.ok) return NextResponse.json({ error: "Unable to load blogs.", detail: data }, { status: 500 });
    return NextResponse.json({ blogs: data });
  } catch (error) {
    console.error("Blog list error:", error);
    return NextResponse.json({ error: "Unable to load blogs." }, { status: 500 });
  }
}

export async function POST(request) {
  const { env } = getCloudflareContext();
  if (!(await verifyBlogSession(request, env.BLOG_SESSION_SECRET))) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  try {
    const body = await request.json();
    const title = clean(body.title, 180);
    const slug = slugify(clean(body.slug || title, 180));
    const excerpt = clean(body.excerpt, 320);
    const content = typeof body.content === "string" ? body.content : "";
    const category = clean(body.category, 80) || "Development";
    const tags = Array.isArray(body.tags) ? body.tags.map((tag) => clean(tag, 40)).filter(Boolean).slice(0, 10) : [];
    const status = body.status === "published" ? "published" : "draft";
    if (!title || !slug || !content.trim()) return NextResponse.json({ error: "Title, slug and article content are required." }, { status: 400 });
    const publishedAt = status === "published" ? new Date().toISOString() : null;
    const record = {
      title, slug, excerpt, content, category, tags,
      featured_image: clean(body.featured_image, 1000) || null,
      seo_title: clean(body.seo_title, 180) || title,
      seo_description: clean(body.seo_description, 320) || excerpt,
      status, published_at: publishedAt, updated_at: new Date().toISOString()
    };
    const response = await supabaseRequest("blogs", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(record)
    });
    const data = await response.json();
    if (!response.ok) {
      const duplicate = response.status === 409;
      return NextResponse.json({ error: duplicate ? "This blog URL already exists. Change the slug." : "Unable to create blog.", detail: data }, { status: duplicate ? 409 : 500 });
    }
    return NextResponse.json({ blog: data[0] }, { status: 201 });
  } catch (error) {
    console.error("Blog create error:", error);
    return NextResponse.json({ error: "Unable to create blog." }, { status: 500 });
  }
}
