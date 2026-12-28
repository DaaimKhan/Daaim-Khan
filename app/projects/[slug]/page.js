import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { projectGroups } from "../../../lib/data";
import ImageZoom from "../ImageZoom";

export const dynamicParams = false;

export function generateStaticParams() {
  return projectGroups.map((group) => ({
    slug: group.slug,
  }));
}

function getGroup(slug) {
  return projectGroups.find((group) => group.slug === slug);
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const group = getGroup(slug);

  if (!group) {
    return {
      title: "Project Not Found",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: `${group.name} Projects | Mohd. Daaim Khan`,
    description: `${group.description} Explore the development work, features and technologies behind ${group.name}.`,
    alternates: {
      canonical: `/projects/${group.slug}`,
    },
    openGraph: {
      title: `${group.name} Projects | Mohd. Daaim Khan`,
      description: group.description,
      url: `https://daaimkhan.com/projects/${group.slug}`,
      images: [
        {
          url: group.image,
          alt: `${group.name} project preview`,
        },
      ],
      type: "website",
    },
  };
}

export default async function ProjectDetailPage({ params }) {
  const { slug } = await params;
  const group = getGroup(slug);

  if (!group) notFound();

  return (
    <main className="project-detail">
      <section className="project-detail-hero">
        <div className="w">
          <Link href="/projects" className="project-back">
            ← All Projects
          </Link>

          <div className="project-detail-grid">
            <div>
              <p className="eyebrow">{group.category}</p>
              <h1>
                {group.name} <span className="gt">Projects</span>
              </h1>
              <p className="mut project-description">
                {group.description}
              </p>

              <div className="project-detail-meta">
                <span>
                  {group.projects.length} {group.projects.length === 1 ? "Project" : "Projects"}
                </span>
                {group.website && (
                  <a
                    href={group.website}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Visit Live Website ↗
                  </a>
                )}
              </div>

              <div className="chips">
                {group.technologies.map((tech) => (
                  <span key={tech}>{tech}</span>
                ))}
              </div>
            </div>

            <ImageZoom
              src={group.image}
              alt={`${group.name} platform`}
              className="project-detail-cover"
            >
              <Image
                src={group.image}
                alt={`${group.name} platform`}
                fill
                priority
                sizes="(max-width: 900px) 100vw, 50vw"
              />
            </ImageZoom>
          </div>
        </div>
      </section>

      <section className="project-list-section">
        <div className="w">
          <p className="eyebrow">Development Portfolio</p>
          <h2>
            Work delivered for <span className="gt">{group.name}</span>
          </h2>
          <p className="mut sub">
            Explore the individual systems, features and technologies
            developed as part of this project ecosystem.
          </p>

          <div className="individual-projects">
            {group.projects.map((project, index) => (
              <article className="individual-project" key={project.id}>
                <ImageZoom
                  src={project.image}
                  alt={`${project.n} interface screenshot`}
                  className="individual-project-image"
                >
                  <Image
                    src={project.image}
                    alt={`${project.n} interface screenshot`}
                    fill
                    priority={index === 0}
                    sizes="(max-width: 760px) 100vw, 50vw"
                  />
                </ImageZoom>

                <div className="individual-project-info">
                  <p className="eyebrow">
                    Project {String(index + 1).padStart(2, "0")} /{" "}
                    {project.cat}
                  </p>
                  <h3>{project.n}</h3>
                  <p className="mut">{project.out}</p>

                  <div className="chips">
                    {project.stack.map((tech) => (
                      <span key={tech}>{tech}</span>
                    ))}
                  </div>

                  {project.u && (
                    <a
                      href={`https://${project.u}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="company-link"
                    >
                      Explore Live Project <span>↗</span>
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="projects-contact">
        <div className="w projects-contact-inner">
          <div>
            <p className="eyebrow">Let's work together</p>
            <h2>
              Need a similar <span className="gt">solution?</span>
            </h2>
            <p className="mut">
              Let's discuss how I can build a solution for your business.
            </p>
          </div>
          <Link href="/contact" className="btn p">
            Start a Project →
          </Link>
        </div>
      </section>
    </main>
  );
}
