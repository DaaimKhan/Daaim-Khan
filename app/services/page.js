import Link from "next/link";
import { services, process as steps, principles } from "../../lib/data";

// Page SEO
export const metadata = {
  title: "Services",
  description:
    "Web development services: custom websites, admin dashboards, LMS, student portals and business platforms from Delhi, India.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <main>
      <section>
        <div className="w">
          <p className="eyebrow">Services</p>
          <h1>
            What I <span className="gt">build</span>
          </h1>

          {/* Service cards */}
          <div className="sg">
            {services.map(([title, desc, id]) => (
              <Link key={title} href={`/projects#${id}`} className="sv">
                <h3>{title}</h3>
                <p className="mut">{desc}</p>
                <span>See related project →</span>
              </Link>
            ))}
          </div>

          {/* Delivery process */}
          <h2 style={{ marginTop: 70 }}>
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

          {/* Quality rules */}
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

          <div className="mid">
            <Link className="btn p" href="/contact">
              Start a project
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}