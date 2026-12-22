import { NextResponse } from "next/server";
import { BLOG_COOKIE } from "../../../../../lib/blog-auth";

export async function POST() {
  const response = NextResponse.json({ success: true });
  response.cookies.set(BLOG_COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
  return response;
}
