import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextResponse } from "next/server";
import { BLOG_COOKIE, BLOG_SESSION_SECONDS_VALUE, createBlogSession, verifyPassword } from "../../../../../lib/blog-auth";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const body = await request.json();
    const password = typeof body.password === "string" ? body.password : "";
    const { env } = getCloudflareContext();
    if (!env.BLOG_ADMIN_PASSWORD || !env.BLOG_SESSION_SECRET) {
      return NextResponse.json({ error: "Admin login is not configured on Cloudflare." }, { status: 503 });
    }
    if (!(await verifyPassword(password, env.BLOG_ADMIN_PASSWORD))) {
      return NextResponse.json({ error: "Incorrect password." }, { status: 401 });
    }
    const token = await createBlogSession(env.BLOG_SESSION_SECRET);
    const response = NextResponse.json({ success: true });
    response.cookies.set(BLOG_COOKIE, token, {
      httpOnly: true,
      secure: new URL(request.url).protocol === "https:",
      sameSite: "lax",
      path: "/",
      maxAge: BLOG_SESSION_SECONDS_VALUE
    });
    return response;
  } catch (error) {
    console.error("Blog login error:", error);
    return NextResponse.json({ error: "Unable to sign in." }, { status: 500 });
  }
}
