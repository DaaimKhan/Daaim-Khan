"use client";
import { useState } from "react";
import { SITE } from "../lib/data";
export function Nav() {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(true);
  const flip = () => {
    const t =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = t;
    setDark(t === "dark");
    try {
      localStorage.setItem("theme", t);
    } catch (e) {}
  };
  const L = [
    ["Work", "#work"],
    ["Services", "#services"],
    ["Process", "#process"],
    ["Contact", "#contact"],
  ];
  return (
    <nav className="nav">
      <div className="w nv">
        <a href="#top" className="logo">
          Mohd. Daaim<b>Khan</b>
        </a>
        <div className={"links" + (open ? " open" : "")}>
          {L.map(([a, h]) => (
            <a key={a} href={h} onClick={() => setOpen(false)}>
              {a}
            </a>
          ))}
        </div>
        <div className="nr">
          <button
            className="tg"
            onClick={flip}
            aria-label="Switch between dark and light theme"
            suppressHydrationWarning
          >
            ◐
          </button>
          <button
            className="tg mb"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label="Toggle menu"
          >
            {open ? "✕" : "☰"}
          </button>
        </div>
      </div>
    </nav>
  );
}
export function ContactForm() {
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");

  const go = async (e) => {
    e.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    setMessage("");

    const form = e.currentTarget;
    const values = Object.fromEntries(new FormData(form));

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Unable to send your enquiry.");
      }

      form.reset();
      setStatus("success");
      setMessage("Thank you! Your enquiry has been received. I'll get back to you soon.");
    } catch (error) {
      setStatus("error");
      setMessage(error.message || "Something went wrong. Please try again.");
    }
  };

  return (
    <form onSubmit={go} className="form">
      <input name="name" placeholder="Your name" required autoComplete="name" maxLength={100} />
      <input name="email" type="email" placeholder="Email" required autoComplete="email" maxLength={254} />
      <input name="company" placeholder="Company / business" maxLength={150} />
      <select name="type" aria-label="Project type" required>
        <option>Business website</option>
        <option>Admin dashboard</option>
        <option>LMS / student portal</option>
        <option>Custom web application</option>
        <option>WordPress / WooCommerce</option>
      </select>
      <textarea name="brief" rows="4" placeholder="Short project brief" required maxLength={5000} />
      <input name="budget" placeholder="Approx. budget (optional)" maxLength={100} />
      <button className="btn p" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending..." : "Send enquiry"}
      </button>
      {message && (
        <p role="status" aria-live="polite" className={status === "error" ? "form-error" : "form-success"}>
          {message}
        </p>
      )}
    </form>
  );
}
