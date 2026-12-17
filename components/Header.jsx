"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

// Menu links (real pages)
const LINKS = [
  ["About", "/about"],
  ["Projects", "/projects"],
  ["Services", "/services"],
  ["Blog", "/blog"],
  ["Contact", "/contact"],
];

export default function Header() {
  const [open, setOpen] = useState(false); // mobile menu state
  const [hidden, setHidden] = useState(false); // header hidden state
  const path = usePathname(); // current page url

  // Smart hide/show on scroll
  useEffect(() => {
    let lastY = window.scrollY;
    let idleTimer;

    const onScroll = () => {
      const y = window.scrollY;
      clearTimeout(idleTimer);

      if (y < 80) setHidden(false); // near top: show
      else if (y > lastY + 4) setHidden(true); // scroll down: hide
      else if (y < lastY - 4) setHidden(false); // scroll up: show

      lastY = y;

      // Scrolling stopped: show again
      idleTimer = setTimeout(() => setHidden(false), 500);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      clearTimeout(idleTimer);
    };
  }, []);

  // Toggle dark/light theme
  const toggleTheme = () => {
    const next =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
  };

  // Never hide while mobile menu is open
  const isHidden = hidden && !open;

  return (
    <nav
      className={"nav" + (isHidden ? " hide" : "")}
      aria-label="Main"
      onFocus={() => setHidden(false)} // keyboard focus shows header
    >
      <div className="w nv">
        <Link href="/" className="logo">
          Mohd. Daaim<b>Khan</b>
        </Link>

        {/* Menu links */}
        <div id="menu" className={"links" + (open ? " open" : "")}>
          {LINKS.map(([label, href]) => (
            <Link
              key={label}
              href={href}
              aria-current={path === href ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {label}
            </Link>
          ))}
        </div>

        <div className="nr">
          <button type="button" className="tg" onClick={toggleTheme} aria-label="Switch theme">
            ◐
          </button>
          {/* Mobile menu button */}
          <button
            type="button"
            className="tg mb"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="menu"
            aria-label="Toggle menu"
          >
            {open ? "✕" : "☰"}
          </button>
        </div>
      </div>
    </nav>
  );
}