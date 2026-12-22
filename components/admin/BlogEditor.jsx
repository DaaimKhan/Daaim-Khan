"use client";

import { useEffect, useId, useRef, useState } from "react";

export default function BlogEditor({ value, onChange }) {
  const rawId = useId();
  const editorId = "blog-editor-" + rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const [status, setStatus] = useState("Loading editor...");
  const valueRef = useRef(value);
  const onChangeRef = useRef(onChange);

  useEffect(() => { onChangeRef.current = onChange; }, [onChange]);

  useEffect(() => {
    let active = true;
    let editor = null;

    const initialize = async () => {
      try {
        const configResponse = await fetch("/api/admin/blog-config", { cache: "no-store" });
        const config = await configResponse.json();
        if (!configResponse.ok) throw new Error(config.error || "Unable to load editor configuration.");
        const apiKey = config.apiKey;
        if (!window.tinymce) {
          let script = document.querySelector("script[data-tinymce]");
          if (!script) {
            script = document.createElement("script");
            script.src = "https://cdn.tiny.cloud/1/" + encodeURIComponent(apiKey) + "/tinymce/7/tinymce.min.js";
            script.referrerPolicy = "origin";
            script.dataset.tinymce = "true";
            document.head.appendChild(script);
          }
          await new Promise((resolve, reject) => {
            if (window.tinymce) return resolve();
            script.addEventListener("load", resolve, { once: true });
            script.addEventListener("error", () => reject(new Error("TinyMCE failed to load. Check the API key and approved domain.")), { once: true });
          });
        }
        if (!active) return;
        await window.tinymce.init({
          selector: "#" + editorId,
          height: 520,
          menubar: true,
          plugins: "anchor autolink charmap codesample emoticons image link lists media searchreplace table visualblocks wordcount",
          toolbar: "undo redo | blocks | bold italic underline strikethrough | alignleft aligncenter alignright | bullist numlist | link image media table | removeformat | code",
          branding: false,
          promotion: false,
          browser_spellcheck: true,
          statusbar: true,
          resize: true,
          paste_data_images: false,
          automatic_uploads: true,
          images_file_types: "jpg,jpeg,png,webp,gif,avif",
          images_upload_handler: async (blobInfo, progress) => {
            const form = new FormData();
            form.append("file", blobInfo.blob(), blobInfo.filename());
            progress(10);
            const response = await fetch("/api/admin/blogs/upload", { method: "POST", body: form });
            const result = await response.json();
            if (!response.ok) throw new Error(result.error || "Inline image upload failed.");
            progress(100);
            return result.url;
          },
          convert_urls: false,
          content_style: "body{font-family:Arial,sans-serif;font-size:16px;line-height:1.75;color:#252535;padding:12px}h1,h2,h3{line-height:1.25}img{max-width:100%;height:auto}",
          setup(instance) {
            editor = instance;
            instance.on("init", () => {
              instance.setContent(valueRef.current || "");
              if (active) setStatus("");
            });
            instance.on("Change KeyUp Undo Redo SetContent", () => onChangeRef.current(instance.getContent()));
          }
        });
      } catch (error) {
        if (active) setStatus(error.message || "Editor could not be loaded.");
      }
    };

    initialize();
    return () => {
      active = false;
      const current = window.tinymce?.get(editorId);
      if (current) current.remove();
      else if (editor) editor.remove();
    };
  }, [editorId]);

  return (
    <div className="blog-editor-wrap">
      <textarea id={editorId} defaultValue={value || ""} onChange={(event) => onChange(event.target.value)} />
      {status && <p className="blog-editor-status">{status}</p>}
    </div>
  );
}
