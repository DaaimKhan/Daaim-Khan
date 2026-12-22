import Link from "next/link";
import { stack } from "../../lib/data";

// Page SEO
export const metadata = {
  title: "About",
  description:
    "About Mohd. Daaim Khan, a full stack web developer in Delhi building custom websites, dashboards and business platforms.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <main>
      <section>
        <div className="w">
          <p className="eyebrow">About</p>
          <h1>
            Hi, I'm <span className="gt">Mohd. Daaim Khan</span>
          </h1>

          {/* Short intro */}
          <p className="lead">
            I'm a full stack web developer based in Delhi. I build websites,
            admin dashboards, LMS platforms and custom business systems that
            are fast, simple to use and easy to grow.
          </p>
          <p className="mut sub">
            I have about 3 years of hands-on development experience and an MCA
            from Chandigarh University. I work full time and also take on
            freelance projects.
          </p>

          {/* Tech stack */}
          <h2 style={{ marginTop: 50 }}>
            What I <span className="gt">work with</span>
          </h2>
          <div className="chips big">
            {stack.map((s) => (
              <span key={s}>{s}</span>
            ))}
          </div>

          {/* Call to action */}
          <div className="cta" style={{ marginTop: 40 }}>
            <Link className="btn p" href="/projects">
              View my work
            </Link>
            <Link className="btn" href="/contact">
              Get in touch 
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}