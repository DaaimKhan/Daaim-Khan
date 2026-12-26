"use client";

import { useRef } from "react";

export default function ImageZoom({ src, alt, className, children }) {
  const dialog = useRef(null);

  return (
    <>
      <button
        type="button"
        className={`zoom-box ${className}`}
        onClick={() => dialog.current.showModal()}
        aria-label={`Open image: ${alt}`}
      >
        {children}
      </button>

      {/* click anywhere or press Esc to close */}
      <dialog
        ref={dialog}
        className="zoom-dialog"
        aria-label={alt}
        onClick={() => dialog.current.close()}
      >
        <button type="button" className="zoom-close" aria-label="Close image">
          ✕
        </button>
        <img src={src} alt={alt} loading="lazy" />
      </dialog>
    </>
  );
}
