export const SIDEBAR_CONTENT = {
  badge: "ANU CLINIC",
  title: "Your health,\ncared for in one place.",
  description:
    "Create your account to book clinic visits, view your medical records, and stay connected with your healthcare team.",
  footer: "ANU Clinic • Medical Portal",
};

export function ClinicSidebar() {
  return (
    <aside className="ac-sidebar-green" aria-label="Clinic overview">
      <div>
        <div className="ac-clinic-badge">
          <span className="ac-clinic-badge-icon" aria-hidden="true">
            +
          </span>
          <span>{SIDEBAR_CONTENT.badge}</span>
        </div>

        <h2 className="ac-sidebar-title">
          {SIDEBAR_CONTENT.title.split("\n").map((line, i) => (
            <span key={i}>
              {line}
              {i === 0 && <br />}
            </span>
          ))}
        </h2>

        <p className="ac-sidebar-desc">{SIDEBAR_CONTENT.description}</p>
      </div>

      <p className="ac-sidebar-footer">{SIDEBAR_CONTENT.footer}</p>
    </aside>
  );
}