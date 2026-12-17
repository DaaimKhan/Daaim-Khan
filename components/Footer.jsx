import Link from "next/link";
import { SITE } from "../lib/data";

// Footer page links
const PAGES = [
  ["Home", "/"],
  ["About", "/about"],
  ["Projects", "/projects"],
  ["Services", "/services"],
  ["Blog", "/blog"],
  ["Contact", "/contact"],
];

export default function Footer() {
  const year = new Date().getFullYear(); // auto-update year

  return (
    <footer className="footer">
      <div className="w">
        <div className="footer-grid">
          {/* Brand + short intro */}
          <div className="footer-brand">
            <Link href="/" className="logo" aria-label="Mohd. Daaim Khan, home">
              Mohd. Daaim<b>Khan</b>
            </Link>
            <p className="mut">
              Full stack web developer in Delhi, building websites and custom
              platforms that help businesses grow.
            </p>
          </div>

          {/* Page links */}
          <nav aria-label="Footer">
            <h2 className="eyebrow">Pages</h2>
            <ul className="footer-list">
              {PAGES.map(([label, href]) => (
                <li key={href}>
                  <Link href={href}>{label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact links */}
          <div>
            <h2 className="eyebrow">Connect</h2>
            <ul className="footer-list">
              <li>
                <a href={`mailto:${SITE.email}`}>Email</a>
              </li>
              <li>
                <a href={SITE.linkedin} target="_blank" rel="noopener noreferrer">
                  LinkedIn<span className="sr"> (opens in new tab)</span>
                </a>
              </li>
              <li>
                <a href={SITE.github} target="_blank" rel="noopener noreferrer">
                  GitHub<span className="sr"> (opens in new tab)</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright bar */}
        <div className="footer-bottom mut">
          <span>© {year} {SITE.name}. All rights reserved.</span>
          <span>Delhi, India</span>
        </div>
      </div>
    </footer>
  );
}