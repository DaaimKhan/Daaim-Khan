import Link from "next/link";

export const metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <section>
      <div className="w">
        <h1>Page <span className="gt">not found</span></h1>
        <p className="mut sub">The page you are looking for does not exist.</p>
        <Link className="btn p" href="/">Back to home</Link>
      </div>
    </section>
  );
}