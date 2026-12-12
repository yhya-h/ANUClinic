import { Link } from "react-router-dom";
import { useAuth } from "@/features/auth/useAuth";
import { homeFor } from "@/lib/roles";

/** Shown inside the app layout when the signed-in role can't use the page (e.g. a student opening a doctor link). */
export default function NoAccess() {
  const { user } = useAuth();

  return (
    <section className="panel error-card">
      <p className="error-code">403</p>
      <h1 className="page-title">You don't have access to this page</h1>
      <p className="muted">
        You're signed in as {user?.fullName ?? "someone"} ({user?.roles.join(", ") || "no role"}). This page is for a
        different role. If you think that's wrong, ask the clinic admin.
      </p>
      <Link to={homeFor(user?.roles ?? [])} className="btn">
        Go to home
      </Link>
    </section>
  );
}
