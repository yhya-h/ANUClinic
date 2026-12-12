import { Link } from "react-router-dom";
import PageHeader from "@/components/PageHeader";
import { useAuth } from "@/features/auth/useAuth";
import StaffDashboard from "@/features/dashboard/StaffDashboard";
import { Roles } from "@/lib/roles";
import { FINALS_TIPS, WHEN_TO_BOOK } from "../tips";

/**
 * Home (the logo link and the landing page after sign-in).
 * Students: finals-week stress tips with a quick way to book. Doctors and admins: today's dashboard, tips folded below.
 */
export default function Home() {
  const { user } = useAuth();
  const roles = user?.roles ?? [];
  const isPatient = roles.includes(Roles.Patient);
  const isAdmin = roles.includes(Roles.Admin);
  const isStaff = isAdmin || roles.includes(Roles.Doctor);
  const firstName = user?.fullName?.split(" ")[0];

  const tips = (
    <>
      <div className="tips-grid">
        {FINALS_TIPS.map((tip) => (
          <section key={tip.title} className="panel tip-card">
            <h2 className="panel-title">{tip.title}</h2>
            <ul className="tip-list">
              {tip.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <section className="panel callout">
        <h2 className="panel-title">When to book a clinic visit</h2>
        <ul className="tip-list">
          {WHEN_TO_BOOK.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        {isPatient && (
          <p className="tip-actions">
            <Link to="/patient/book" className="btn">
              Book an appointment
            </Link>{" "}
            <span className="muted">Booking is open every evening from 18:00 to midnight.</span>
          </p>
        )}
        <p className="tip-urgent">
          {/* TODO: add your university's counselling contact here if it has one. */}
          <strong>Don't wait for a slot</strong> if you feel unsafe, have thoughts of harming yourself, or have
          chest pain or trouble breathing. Call emergency services (123 in Egypt) or go to the nearest emergency
          department, and tell someone you trust.
        </p>
      </section>
    </>
  );

  if (isStaff) {
    return (
      <>
        <PageHeader
          title={firstName ? `Good to see you, ${firstName}` : "Today"}
          subtitle={isAdmin ? "The whole clinic today." : "Your patients today."}
        />
        <StaffDashboard isAdmin={isAdmin} />
        <details className="tips-fold">
          <summary>Finals-week tips we show students</summary>
          {tips}
        </details>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title={firstName ? `Hi, ${firstName}` : "Welcome"}
        subtitle="Finals week is hard. Here are some small things that make it easier."
      >
        {isPatient && (
          <Link to="/patient/book" className="btn">
            Book an appointment
          </Link>
        )}
      </PageHeader>
      {tips}
    </>
  );
}
