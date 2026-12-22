import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextResponse } from "next/server";
import { verifyBlogSession } from "../../../../../lib/blog-auth";

export const runtime = "nodejs";

const MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"]);

export async function POST(request) {
  const { env } = getCloudflareContext();
  if (!(await verifyBlogSession(request, env.BLOG_SESSION_SECRET))) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  try {
    if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) return NextResponse.json({ error: "Supabase storage is not configured." }, { status: 503 });
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File) || !file.size) return NextResponse.json({ error: "Select an image first." }, { status: 400 });
    if (!MIME_TYPES.has(file.type)) return NextResponse.json({ error: "Use JPG, PNG, WebP, GIF or AVIF images." }, { status: 400 });
    if (file.size > 5 * 1024 * 1024) return NextResponse.json({ error: "Image size must be 5 MB or less." }, { status: 400 });
    const extension = file.type.split("/")[1].replace("jpeg", "jpg");
    const path = new Date().getUTCFullYear() + "/" + crypto.randomUUID() + "." + extension;
    const base = env.SUPABASE_URL.replace(/\/$/, "");
    const upload = await fetch(base + "/storage/v1/object/blog-images/" + path.split("/").map(encodeURIComponent).join("/"), {
      method: "POST",
      headers: {
        apikey: env.SUPABASE_SERVICE_ROLE_KEY,
        Authorization: "Bearer " + env.SUPABASE_SERVICE_ROLE_KEY,
        "Content-Type": file.type,
        "Cache-Control": "public, max-age=31536000, immutable",
        "x-upsert": "false"
      },
      body: await file.arrayBuffer()
    });
    const result = await upload.json().catch(() => ({}));
    if (!upload.ok) {
      console.error("Supabase image upload failed:", upload.status, result);
      return NextResponse.json({ error: "Image upload failed. Check the blog-images storage bucket." }, { status: 500 });
    }
    return NextResponse.json({ url: base + "/storage/v1/object/public/blog-images/" + path, path });
  } catch (error) {
    console.error("Blog image upload error:", error);
    return NextResponse.json({ error: "Unable to upload image." }, { status: 500 });
  }
}
