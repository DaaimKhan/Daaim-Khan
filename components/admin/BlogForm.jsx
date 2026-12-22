"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import BlogEditor from "./BlogEditor";

const slugify = (value) => value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export default function BlogForm({ initialData = null }) {
  const router = useRouter();
  const [form, setForm] = useState({
    title: initialData?.title || "",
    slug: initialData?.slug || "",
    excerpt: initialData?.excerpt || "",
    content: initialData?.content || "",
    category: initialData?.category || "Development",
    tags: Array.isArray(initialData?.tags) ? initialData.tags.join(", ") : "",
    featured_image: initialData?.featured_image || "",
    seo_title: initialData?.seo_title || "",
    seo_description: initialData?.seo_description || "",
    status: initialData?.status || "draft"
  });
  const [slugTouched, setSlugTouched] = useState(Boolean(initialData?.slug));
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const handleTitle = (value) => {
    setForm((current) => ({
      ...current,
      title: value,
      slug: slugTouched ? current.slug : slugify(value),
      seo_title: current.seo_title || value
    }));
  };

  const uploadImage = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const data = new FormData();
      data.append("file", file);
      const response = await fetch("/api/admin/blogs/upload", { method: "POST", body: data });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Image upload failed.");
      update("featured_image", result.url);
    } catch (uploadError) {
      setError(uploadError.message);
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        ...form,
        tags: form.tags.split(",").map((tag) => tag.trim()).filter(Boolean)
      };
      const editing = Boolean(initialData?.id);
      const response = await fetch(editing ? "/api/admin/blogs/" + initialData.id : "/api/admin/blogs", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to save blog.");
      router.push("/admin/blog");
      router.refresh();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="blog-form" onSubmit={save}>
      <div className="blog-form-grid">
        <label>Blog title<input required maxLength={180} value={form.title} onChange={(event) => handleTitle(event.target.value)} placeholder="Enter article title" /></label>
        <label>URL slug<input required maxLength={160} value={form.slug} onChange={(event) => { setSlugTouched(true); update("slug", slugify(event.target.value)); }} placeholder="article-url-slug" /><small>Public URL: /blog/{form.slug || "your-slug"}</small></label>
      </div>
      <label>Short description<textarea maxLength={320} rows={3} value={form.excerpt} onChange={(event) => update("excerpt", event.target.value)} placeholder="A short summary shown on the blog listing and search results." /></label>
      <label>Article content</label>
      <BlogEditor value={form.content} onChange={(content) => update("content", content)} />
      <div className="blog-form-grid">
        <label>Category<input maxLength={80} value={form.category} onChange={(event) => update("category", event.target.value)} placeholder="Development" /></label>
        <label>Tags<input value={form.tags} onChange={(event) => update("tags", event.target.value)} placeholder="Next.js, React, SEO" /><small>Separate tags with commas.</small></label>
      </div>
      <div className="blog-image-field">
        <label>Featured image<input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" onChange={uploadImage} disabled={uploading} /></label>
        {uploading && <span>Uploading image...</span>}
        {form.featured_image && <div className="blog-image-preview"><img src={form.featured_image} alt="Featured image preview" /><button type="button" className="blog-button secondary" onClick={() => update("featured_image", "")}>Remove image</button></div>}
      </div>
      <div className="blog-form-grid">
        <label>SEO title<input maxLength={180} value={form.seo_title} onChange={(event) => update("seo_title", event.target.value)} placeholder="Search engine title" /></label>
        <label>SEO description<textarea maxLength={320} rows={2} value={form.seo_description} onChange={(event) => update("seo_description", event.target.value)} placeholder="Meta description" /></label>
      </div>
      <label>Publication status<select value={form.status} onChange={(event) => update("status", event.target.value)}><option value="draft">Save as draft</option><option value="published">Publish now</option></select></label>
      {error && <p className="blog-error">{error}</p>}
      <div className="blog-form-actions">
        <button type="button" className="blog-button secondary" onClick={() => router.push("/admin/blog")}>Cancel</button>
        <button type="submit" className="blog-button" disabled={saving || uploading}>{saving ? "Saving..." : initialData ? "Update article" : "Save article"}</button>
      </div>
    </form>
  );
}
