import { SITE } from "../../lib/data";
import { ContactForm } from "../../components/Client";

// Page SEO
export const metadata = {
  title: "Contact",
  description:
    "Contact Mohd. Daaim Khan to discuss your website, dashboard or custom web project.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <main>
      <section>
        <div className="w cg">
          <div>
            <p className="eyebrow">Contact</p>
            <h1>
              Have a project in mind? <span className="gt">Let's talk.</span>
            </h1>
            <p className="mut sub">
              Tell me briefly what you need. I'll reply with next steps.
            </p>

            {/* Quick contact buttons */}
            <div className="cta">
              <a className="btn p" href={`mailto:${SITE.email}`}>
                Email
              </a>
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