import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextResponse } from "next/server";
import { verifyBlogSession } from "../../../../../lib/blog-auth";

export const runtime = "nodejs";

export async function GET(request) {
  const { env } = getCloudflareContext();
  const authenticated = await verifyBlogSession(request, env.BLOG_SESSION_SECRET);
  return NextResponse.json({ authenticated });
}
