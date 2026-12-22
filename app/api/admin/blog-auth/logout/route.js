import { NextResponse } from "next/server";
import { BLOG_COOKIE } from "../../../../../lib/blog-auth";

export async function POST(request) {
  const response = NextResponse.json({ success: true });
  response.cookies.set(BLOG_COOKIE, "", { httpOnly: true, secure: new URL(request.url).protocol === "https:", sameSite: "lax", path: "/", maxAge: 0 });
  return response;
}
