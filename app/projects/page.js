import Link from "next/link";
import Demo from "../../components/Demo";
import { projects } from "../../lib/data";

// Page SEO
export const metadata = {
  title: "Projects",
  description:
    "Selected web projects: dashboards, LMS, portals and business websites built with PHP, CodeIgniter, React and WordPress.",
  alternates: { canonical: "/projects" },
};

export default function ProjectsPage() {
  return (
    <main>
      <section>
        <div className="w">
          <p className="eyebrow">Projects</p>
          <h1>
            Selected <span className="gt">work</span>
          </h1>
          <p className="mut sub">
            Interactive previews of the kind of systems I build.
          </p>

          {/* All projects list */}
          <div className="pg">
            {projects.map((p) => (
              <article key={p.id} id={p.id} className="pc">
                <Demo p={p} />
                <div className="pi">
                  <p className="eyebrow">{p.cat}</p>
                  <h3>{p.n}</h3>
                  <p className="mut">{p.out}</p>
                  <div className="chips">
                    {p.stack.map((s) => (
                      <span key={s}>{s}</span>
                    ))}
                  </div>
                  <Link className="lnk" href="/contact">
                    Discuss a similar system →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}