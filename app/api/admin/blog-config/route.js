import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextResponse } from "next/server";
import { verifyBlogSession } from "../../../../lib/blog-auth";

export const runtime = "nodejs";

export async function GET(request) {
  const { env } = getCloudflareContext();
  if (!(await verifyBlogSession(request, env.BLOG_SESSION_SECRET))) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  if (!env.TINYMCE_API_KEY) {
    return NextResponse.json({ error: "TinyMCE API key is missing from Cloudflare Worker variables." }, { status: 503 });
  }
  return NextResponse.json({ apiKey: env.TINYMCE_API_KEY });
}
