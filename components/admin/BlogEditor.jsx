"use client";

import { useState } from "react";
import { Editor } from "@tinymce/tinymce-react";
import { supabase } from "@/lib/supabase";

export default function BlogEditor({ initialData = {}, onSave }) {
  const [title, setTitle] = useState(initialData.title || "");
  const [slug, setSlug] = useState(initialData.slug || "");
  const [excerpt, setExcerpt] = useState(initialData.excerpt || "");
  const [content, setContent] = useState(initialData.content || "");
  const [category, setCategory] = useState(initialData.category || "");
  const [tags, setTags] = useState((initialData.tags || []).join(", "));
  const [image, setImage] = useState(initialData.featured_image || "");
  const [seoTitle, setSeoTitle] = useState(initialData.seo_title || "");
  const [seoDescription, setSeoDescription] = useState(initialData.seo_description || "");
  const [status, setStatus] = useState(initialData.status || "draft");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);

  const makeSlug = value =>
    value.toLowerCase().trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  const uploadImage = async file => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be below 5MB.");
      return;
    }

    setUploading(true);
    setError("");

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Please login again.");

      const extension = file.name.split(".").pop().toLowerCase();
      const path = `${user.id}/${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("blog-images")
        .upload(path, file, { contentType: file.type, upsert: false });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from("blog-images").getPublicUrl(path);
      setImage(data.publicUrl);
    } catch (err) {
      setError(err.message || "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const save = async e => {
    e.preventDefault();
    setError("");

    const text = content.replace(/<[^>]*>|&nbsp;/g, "").trim();
    const hasMedia = /<(img|iframe|video|table)\b/i.test(content);

    if (!title.trim() || (!text && !hasMedia)) {
      setError("Title and content are required.");
      return;
    }

    setSaving(true);

    try {
      const finalSlug = makeSlug(slug || title);
      if (!finalSlug) throw new Error("Please enter a valid slug.");

      await onSave({
        title: title.trim(),
        slug: finalSlug,
        excerpt: excerpt.trim(),
        content,
        category: category.trim(),
        tags: tags.split(",").map(tag => tag.trim()).filter(Boolean),
        featured_image: image,
        seo_title: seoTitle.trim(),
        seo_description: seoDescription.trim(),
        status,
        published_at: status === "published"
          ? initialData.published_at || new Date().toISOString()
          : null
      });
    } catch (err) {
      setError(err.message || "Unable to save blog.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} className="space-y-5">
      {error && <p className="rounded-lg bg-red-100 p-3 text-sm text-red-700">{error}</p>}

      <div>
        <label className="mb-2 block font-medium">Blog title *</label>
        <input
          required
          value={title}
          onChange={e => {
            setTitle(e.target.value);
            if (!initialData.id && !slugEdited) setSlug(makeSlug(e.target.value));
          }}
          className="w-full rounded-lg border p-3"
          placeholder="Enter blog title"
        />
      </div>

      <div>
        <label className="mb-2 block font-medium">URL slug *</label>
        <input
          required
          value={slug}
          onChange={e => {
            setSlugEdited(true);
            setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-/, ""));
          }}
          className="w-full rounded-lg border p-3"
          placeholder="blog-url-slug"
        />
      </div>

      <div>
        <label className="mb-2 block font-medium">Short description</label>
        <textarea
          value={excerpt}
          onChange={e => setExcerpt(e.target.value)}
          rows={3}
          maxLength={300}
          className="w-full rounded-lg border p-3"
        />
      </div>

      <div>
        <label className="mb-2 block font-medium">Blog content *</label>
        <Editor
          apiKey={process.env.NEXT_PUBLIC_TINYMCE_API_KEY}
          value={content}
          onEditorChange={setContent}
          init={{
            height: 550,
            menubar: true,
            plugins: "advlist autolink lists link image charmap preview anchor searchreplace visualblocks code fullscreen insertdatetime media table help wordcount",
            toolbar: "undo redo | blocks | bold italic underline | alignleft aligncenter alignright | bullist numlist | link image table | removeformat | code fullscreen",
            content_style: "body { font-family:Arial,sans-serif; font-size:16px; line-height:1.7; }",
            branding: false,
            promotion: false
          }}
        />
      </div>

      <div>
        <label className="mb-2 block font-medium">Featured image</label>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          disabled={uploading}
          onChange={e => {
            uploadImage(e.target.files?.[0]);
            e.target.value = "";
          }}
          className="w-full rounded-lg border p-3"
        />
        {uploading && <p className="mt-2 text-sm">Uploading image...</p>}
        {image && (
          <div className="mt-3">
            <img src={image} alt="Featured preview" className="h-40 w-full rounded-lg object-cover" />
            <button type="button" onClick={() => setImage("")} className="mt-2 text-sm text-red-600">Remove image</button>
          </div>
        )}
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label className="mb-2 block font-medium">Category</label>
          <input value={category} onChange={e => setCategory(e.target.value)} className="w-full rounded-lg border p-3" />
        </div>
        <div>
          <label className="mb-2 block font-medium">Tags (comma separated)</label>
          <input value={tags} onChange={e => setTags(e.target.value)} className="w-full rounded-lg border p-3" />
        </div>
      </div>

      <div className="space-y-3 rounded-lg border p-4">
        <h3 className="font-semibold">SEO settings</h3>
        <input value={seoTitle} onChange={e => setSeoTitle(e.target.value)} placeholder="SEO title" className="w-full rounded-lg border p-3" />
        <textarea value={seoDescription} onChange={e => setSeoDescription(e.target.value)} placeholder="SEO meta description" rows={3} className="w-full rounded-lg border p-3" />
      </div>

      <div>
        <label className="mb-2 block font-medium">Publishing status</label>
        <select value={status} onChange={e => setStatus(e.target.value)} className="w-full rounded-lg border p-3">
          <option value="draft">Save as draft</option>
          <option value="published">Publish</option>
        </select>
      </div>

      <button disabled={saving || uploading} className="rounded-lg bg-black px-6 py-3 font-semibold text-white disabled:opacity-50">
        {saving ? "Saving..." : status === "published" ? "Publish blog" : "Save draft"}
      </button>
    </form>
  );
}
