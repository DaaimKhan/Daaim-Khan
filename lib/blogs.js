import { cache } from "react";
import { createClient } from "@supabase/supabase-js";

export const SITE_URL = "https://daaimkhan.com";

export const getBlogs = cache(async () => {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    { auth: { persistSession: false } }
  );

  const { data, error } = await supabase
    .from("blogs")
    .select("id,title,slug,excerpt,featured_image,category,published_at")
    .eq("status", "published")
    .order("published_at", { ascending: false });

  // Throw so a failed refresh keeps the last good page instead of caching an empty one
  if (error) throw new Error(`Blog listing error: ${error.message}`);
  return data ?? [];
});