import { Link } from "react-router-dom";
import { ClinicSidebar } from "@/features/auth/components/ClinicSidebar";
import "./landing.css";

const stats = [
  { label: "Care Type", value: "1-on-1 Direct" },
  { label: "Consultation", value: "Comprehensive" },
  { label: "Format", value: "By Appointment" },
];

export default function Landing() {
  return (
    <div className="ac-auth-wrapper">
      <div className="ac-split-card">
        <ClinicSidebar />

        <div className="ac-form-pane">
          <section className="landing-card">
            <span className="landing-badge">
              <img src="/badge-plus.svg" alt="" width={14} height={14} />
              Solo Practice · Direct Consultation
            </span>

            <h1 className="landing-title">Welcome to ANU Clinic</h1>
            <p className="landing-subtitle">
              Personalized, direct care with our dedicated practitioner.
            </p>

            <dl className="landing-stats">
              {stats.map((s) => (
                <div key={s.label}>
                  <dt>{s.label}</dt>
                  <dd>{s.value}</dd>
                </div>
              ))}
            </dl>

            <Link to="/patient/book" className="landing-button">
              Book an appointment
              <img src="/calendar.svg" alt="" width={16} height={16} />
            </Link>

            <p className="landing-footer">
              Already have an appointment?{" "}
              <Link to="/login">Sign in</Link>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}