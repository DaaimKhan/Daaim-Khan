import "./globals.css";
import { SITE } from "../lib/data";
import Header from "../components/Header";
import Footer from "../components/Footer";
import InlineScript from "../components/InlineScript";

// SEO meta tags
export const metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "Mohd. Daaim Khan | Full Stack Web Developer in Delhi",
    template: "%s | Mohd. Daaim Khan",
  },
  description:
    "Mohd. Daaim Khan is a full stack web developer in Delhi specializing in custom websites, admin dashboards, LMS and student portals using PHP, CodeIgniter, React and WordPress.",
  authors: [{ name: SITE.name }],
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  icons: { icon: "https://daaimkhan.com/favicon.png" },
  // Social share preview
  openGraph: {
    type: "website",
    url: SITE.url,
    siteName: "Mohd. Daaim Khan",
    title: "Mohd. Daaim Khan | Full Stack Web Developer",
    description:
      "Custom websites, admin dashboards, LMS and student portals using PHP, CodeIgniter and React.",
    locale: "en_IN",
    images: ["/og-image.png"],
  },
  twitter: {
    card: "summary_large_image",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Mohd. Daaim Khan, Full Stack Web Developer" }],
    title: "Mohd. Daaim Khan | Full Stack Web Developer",
    description:
      "Custom websites, dashboards, LMS and portals from Delhi, India.",
  },
};

// Mobile + browser color
export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#07070c",
};

// Google structured data (Person + WebSite)
const schema = [
  {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${SITE.url}/#person`,
    name: "Mohd. Daaim Khan",
    url: SITE.url,
    jobTitle: "Full Stack Web Developer",
    description:
      "Mohd. Daaim Khan is a full stack web developer based in Delhi, India.",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Delhi",
      addressCountry: "IN",
    },
    sameAs: [
      "https://www.instagram.com/daaim_khan54/",
      "https://www.linkedin.com/in/mohd-daaim-khan-86a7b8238/",
      "https://www.youtube.com/@daaimkhan9387",
      "https://www.facebook.com/mohddaaimkhan/",
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE.url}/#website`,
    name: "Mohd. Daaim Khan",
    alternateName: "Daaim Khan",
    url: SITE.url,
  }
];

// Set theme before paint
const themeScript = `
  try {
    var saved = localStorage.getItem("theme");
    var prefersLight = matchMedia("(prefers-color-scheme: light)").matches;
    document.documentElement.dataset.theme = saved || (prefersLight ? "light" : "dark");
  } catch (e) {
    document.documentElement.dataset.theme = "dark";
  }
`;

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        {/* Theme without flicker */}
        <InlineScript html={themeScript} />

        {/* SEO schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
          }}
        />
      </head>
      <body>
        <a href="#main" className="skip">Skip to main content</a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}