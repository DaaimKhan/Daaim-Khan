import { getCloudflareContext } from "@opennextjs/cloudflare";

export async function getPublishedBlogs() {
  try {
    const { env } = getCloudflareContext();
    if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) return [];
    const url = env.SUPABASE_URL.replace(/\/$/, "");
    const response = await fetch(
      url + "/rest/v1/blogs?select=id,title,slug,excerpt,category,tags,featured_image,seo_title,seo_description,published_at,created_at&status=eq.published&order=published_at.desc",
      {
        headers: {
          apikey: env.SUPABASE_SERVICE_ROLE_KEY,
          Authorization: "Bearer " + env.SUPABASE_SERVICE_ROLE_KEY
        },
        cache: "no-store"
      }
    );
    if (!response.ok) {
      console.error("Published blogs query failed:", response.status, await response.text());
      return [];
    }
    return await response.json();
  } catch (error) {
    console.error("Published blogs error:", error);
    return [];
  }
}

export async function getPublishedBlogBySlug(slug) {
  try {
    const { env } = getCloudflareContext();
    if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) return null;
    const url = env.SUPABASE_URL.replace(/\/$/, "");
    const response = await fetch(
      url + "/rest/v1/blogs?select=*&status=eq.published&slug=eq." + encodeURIComponent(slug) + "&limit=1",
      {
        headers: {
          apikey: env.SUPABASE_SERVICE_ROLE_KEY,
          Authorization: "Bearer " + env.SUPABASE_SERVICE_ROLE_KEY
        },
        cache: "no-store"
      }
    );
    if (!response.ok) {
      console.error("Published blog query failed:", response.status, await response.text());
      return null;
    }
    const rows = await response.json();
    return rows[0] || null;
  } catch (error) {
    console.error("Published blog error:", error);
    return null;
  }
}
