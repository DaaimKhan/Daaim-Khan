import Demo from "../components/Demo";
import { ContactForm } from "../components/Client";
import {
  SITE,
  projects,
  projectGroups,
  services,
  stack,
  process as steps,
  principles,
} from "../lib/data";
import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <main id="top">
      {/* Hero section */}
      <section className="hero">
        <div className="aur" />
        <div className="w hg">
          <div>
            <p className="badge">
              <span className="dot" />
              Open for new projects
            </p>
            <h1 style={{ fontSize: "clamp(1.9625rem, 5.3625vw, 4.1625rem)" }}>
              Turning Business Challenges into{" "}
              <span className="gt">Scalable Digital Solutions</span>
            </h1>
            <p className="lead">
              As a full stack web developer based in Delhi, I build
              high-performance websites and custom business platforms that
              streamline operations, strengthen your digital presence and grow
              with your business.
            </p>
            <div className="cta">
              <a className="btn p" href="#work">View selected work</a>
              <a className="btn" href="#contact">Start a project</a>
            </div>
          </div>
          <Demo p={{ ...projects[1], u: "" }} priority />
        </div>
      </section>
      
      {/* Projects section */}
      <section id="work">
        <div className="w">
          <p className="eyebrow">Selected work</p>
          <h2>
            Companies I've worked with, <span className="gt">projects I've built</span>
          </h2>
          <p className="mut sub">
            Explore real-world websites, platforms and business applications
            developed across different industries.
          </p>

          <div className="company-grid" style={{ marginTop: 48 }}>
            {projectGroups.map((group, index) => (
              <article className="company-card" key={group.slug}>
                <Link
                  href={`/projects/${group.slug}`}
                  className="company-image"
                >
                  <Image
                    src={group.image}
                    alt={`${group.name} projects`}
                    fill
                    sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 580px"
                    priority={index < 2}
                  />
                  <span className="company-number">
                    0{index + 1}
                  </span>
                  <span className="company-arrow">↗</span>
                </Link>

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
                      {group.projects.length} Projects
                    </span>
                  </div>

                  <Link
                    href={`/projects/${group.slug}`}
                    className="company-link"
                  >
                    Explore projects <span>→</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div className="mid">
            <Link href="/projects" className="btn p">
              View all projects →
            </Link>
          </div>
        </div>
      </section>

      {/* Services section */}
      <section id="services">
        <div className="w">
          <p className="eyebrow">Services</p>
          <h2>
            What I <span className="gt">build</span>
          </h2>
          <div className="sg">
            {services.map(([title, desc, link]) => {
              const group = projectGroups.find((g) => g.projectIds.includes(link));

              return (
                <Link
                  key={title}
                  href={group ? `/projects/${group.slug}` : "/projects"}
                  className="sv"
                >
                  <h3>{title}</h3>
                  <p className="mut">{desc}</p>
                  <span>See related project →</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Tech stack section */}
      <section>
        <div className="w">
          <p className="eyebrow">Capabilities</p>
          <h2>
            Technology <span className="gt">stack</span>
          </h2>
          <div className="chips big">
            {stack.map((s) => (
              <span key={s}>{s}</span>
            ))}
          </div>
          <p className="mut sub">
            Complete business-facing web systems — not just pages. About 3
            years of hands-on development, an MCA from Chandigarh University,
            currently working at{" "}
            <a
              href="https://marketingraisers.com/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Marketing Raisers
            </a>{" "}
            and taking on freelance projects.
          </p>
        </div>
      </section>

      {/* Process + principles */}
      <section id="process">
        <div className="w">
          <p className="eyebrow">Process</p>
          <h2>
            How projects are <span className="gt">delivered</span>
          </h2>
          <ol className="sg pr">
            {steps.map(([title, desc], i) => (
              <li key={title} className="sv">
                <b className="num">0{i + 1}</b>
                <h3>{title}</h3>
                <p className="mut">{desc}</p>
              </li>
            ))}
          </ol>

          <h2 style={{ marginTop: 70 }}>
            Quality <span className="gt">principles</span>
          </h2>
          <div className="sg">
            {principles.map(([title, desc]) => (
              <div key={title} className="sv">
                <h3>{title}</h3>
                <p className="mut">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact section */}
      <section id="contact">
        <div className="w cg">
          <div>
            <p className="eyebrow">Contact</p>
            <h2>
              Have a project in mind? <span className="gt">Let's talk.</span>
            </h2>
            <p className="mut sub">
              Tell me briefly what you need — I'll reply with next steps.
            </p>

            {/* Contact buttons */}
            <div className="cta">
              <a className="btn p" href={`mailto:${SITE.email}`}>Email</a>
              <a className="btn" href={SITE.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
              <a className="btn" href={SITE.github} target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
              {SITE.whatsapp && (
                <a className="btn" href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noopener noreferrer">
                  WhatsApp
                </a>
              )}
            </div>
          </div>

          {/* Contact form */}
          <ContactForm />
        </div>
      </section>
    </main>
  );
}