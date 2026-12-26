import Link from "next/link";
import Image from "next/image";
import { projectGroups } from "../../lib/data";
import ImageZoom from "./ImageZoom";

export const metadata = {
  title: "Projects & Portfolio | Mohd. Daaim Khan",
  description:
    "Explore web development projects, business platforms, LMS solutions, admin dashboards and custom web applications built by Mohd. Daaim Khan.",
  alternates: {
    canonical: "/projects",
  },
};

export default function ProjectsPage() {
  return (
    <main className="projects-page">
      <section className="projects-hero">
        <div className="w">
          <p className="eyebrow">Portfolio / Selected Work</p>
          <h1>
            Projects built for <span className="gt">real businesses.</span>
          </h1>
          <p className="mut sub">
            A collection of digital products, business platforms and
            custom web applications developed across different industries.
          </p>
          <div className="projects-count">
            <span>{projectGroups.length} Companies</span>
            <span>
              {projectGroups.reduce(
                (total, group) => total + group.projects.length,
                0
              )}{" "}
              Projects
            </span>
          </div>
        </div>
      </section>

      <section className="projects-section">
        <div className="w">
          <div className="company-grid">
            {projectGroups.map((group, index) => (
              <article className="company-card" key={group.id}>
                <ImageZoom
                  src={group.image}
                  alt={`${group.name} project preview`}
                  className="company-image"
                >
                  <Image
                    src={group.image}
                    alt={`${group.name} project preview`}
                    fill
                    priority={index < 2}
                    sizes="(max-width: 700px) 100vw, (max-width: 980px) 50vw, 50vw"
                  />
                  <span className="company-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="company-arrow">↗</span>
                </ImageZoom>

                <div className="company-info">
                  <p className="eyebrow">{group.category}</p>
                  <h2>
                    <Link href={`/projects/${group.slug}`}>
                      {group.name}
                    </Link>
                  </h2>
                  <p className="mut">{group.description}</p>

                  <div className="company-meta">
                    <span>
                      {group.projects.length}{" "}
                      {group.projects.length === 1 ? "Project" : "Projects"}
                    </span>
                    {group.website && (
                      <a
                        href={group.website}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Live Website ↗
                      </a>
                    )}
                  </div>

                  <div className="chips">
                    {group.technologies.map((tech) => (
                      <span key={tech}>{tech}</span>
                    ))}
                  </div>

                  <Link
                    href={`/projects/${group.slug}`}
                    className="company-link"
                  >
                    Explore Projects <span>→</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="projects-contact">
        <div className="w projects-contact-inner">
          <div>
            <p className="eyebrow">Have a similar requirement?</p>
            <h2>
              Let's build something <span className="gt">valuable.</span>
            </h2>
            <p className="mut">
              Have a business idea or need a custom web application?
              Let's discuss your project.
            </p>
          </div>
          <Link href="/contact" className="btn p">
            Discuss Your Project →
          </Link>
        </div>
      </section>
    </main>
  );
}
