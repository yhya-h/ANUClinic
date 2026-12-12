import { Link } from "react-router-dom";
import { useAuth } from "@/features/auth/useAuth";
import { homeFor } from "@/lib/roles";
import "@/styles/app.css";

/** Shown for any URL that matches no route, signed in or not. */
export default function NotFound() {
  const { user } = useAuth();
  const home = user ? homeFor(user.roles) : "/";

  return (
    <main className="error-page">
      <section className="panel error-card">
        <p className="error-code">404</p>
        <h1 className="page-title">Page not found</h1>
        <p className="muted">The link may be old or mistyped. Nothing was changed.</p>
        <Link to={home} className="btn">
          {user ? "Go to home" : "Go to the start page"}
        </Link>
      </section>
    </main>
  );
}
