import "./blog-admin.css";

export const metadata = {
  title: "Blog Admin",
  robots: { index: false, follow: false }
};

export default function BlogAdminLayout({ children }) {
  return <div className="blog-admin-shell">{children}</div>;
}
