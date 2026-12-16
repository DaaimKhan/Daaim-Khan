import "./globals.css";
import { SITE } from "../lib/data";


export const metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "Mohd. Daaim Khan | Full Stack Web Developer in Delhi",
    template: "%s | Mohd. Daaim Khan",
  },
  description:
    "Mohd. Daaim Khan is a full stack web developer in Delhi specializing in custom websites, admin dashboards, LMS and student portals using PHP, CodeIgniter, React and WordPress.",
  authors: [{ name: SITE.name }],
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
    },
  },
  icons: {
    icon: "/favicon.png",
  },
  openGraph: {
    type: "website",
    url: SITE.url,
    siteName: "Mohd. Daaim Khan",
    title: "Mohd. Daaim Khan | Full Stack Web Developer",
    description:
      "Custom websites, admin dashboards, LMS and student portals using PHP, CodeIgniter and React.",
    locale: "en_IN",
    images: ["/og-image.png"],
    // Add images only after confirming the image exists in /public.
  },
  twitter: {
    card: "summary",
    images: ["/og-image.png"],
    title: "Mohd. Daaim Khan | Full Stack Web Developer",
    description:
      "Custom websites, dashboards, LMS and portals from Delhi, India.",
  },
};


export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#07070c",
};

const init = `try{var t=localStorage.getItem("theme")||(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme="dark"}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: init }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
