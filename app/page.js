import Home from "../components/Home";
export const metadata = {
  alternates: {
    canonical: "/",
  },
};
// Homepage entry point
export default function Page() {
  return <Home />;
}