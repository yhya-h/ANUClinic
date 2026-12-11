import { Link, useNavigate, useParams } from "react-router-dom";
import ErrorAlert from "@/components/ErrorAlert";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import { useAuth } from "@/features/auth/useAuth";
import { useFetch } from "@/hooks/useFetch";
import { formatDate, formatTime } from "@/lib/dates";
import { Roles } from "@/lib/roles";
import EntryForm from "../components/EntryForm";
import { visitRecord } from "../api";

/**
 * One visit's record and prescription, opened from the "Visit record" button on any appointment list.
 * Doctors edit their own visits, admins any visit; cancelled and no-show visits are read-only (the API decides).
 */
export default function VisitRecord() {
  const { appointmentId = "" } = useParams();
  const id = Number(appointmentId);
  const navigate = useNavigate();
  const { user } = useAuth();
  const isDoctor = user?.roles.includes(Roles.Doctor) ?? false;

  const visit = useFetch(() => visitRecord(id), appointmentId);
  const data = visit.data;
  const a = data?.appointment;

  return (
    <>
      <PageHeader title={a ? `Visit record · ${a.patientName}` : "Visit record"} subtitle={a ? `${a.doctorName}` : undefined}>
        <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>
          ← Back
        </button>
        {a && isDoctor && (
          <Link to={`/doctor/patients/${a.patientId}?appointment=${a.id}`} className="btn btn-secondary">
            Patient page
          </Link>
        )}
      </PageHeader>

      <ErrorAlert errors={visit.error} />
      {visit.loading && !data && (
        <section className="panel">
          <p className="empty">Loading…</p>
        </section>
      )}

      {data && a && (
        <>
          <section className="panel">
            <div className="panel-head">
              <h2 className="panel-title">This visit</h2>
              <StatusBadge status={a.status} />
            </div>
            <div className="upcoming-when">
              {formatDate(a.start)} · {formatTime(a.start)}–{formatTime(a.end)}
            </div>
            <h3 className="section-title">Situation, in the student's words</h3>
            <p className="quote">{a.reason}</p>
          </section>

          {data.canEdit ? (
            <EntryForm key={data.entry?.id ?? "new"} appointmentId={a.id} existing={data.entry} onSaved={visit.reload} />
          ) : (
            <section className="panel">
              <h2 className="panel-title">Record and prescription</h2>
              <p className="muted">{data.readOnlyReason}</p>
              {data.entry && (
                <dl className="entry-body" style={{ marginTop: 14 }}>
                  <dt>Diagnosis</dt>
                  <dd>{data.entry.diagnosis || "—"}</dd>
                  <dt>Notes</dt>
                  <dd>{data.entry.notes || "—"}</dd>
                  <dt>Prescription</dt>
                  <dd>{data.entry.treatment || "—"}</dd>
                </dl>
              )}
            </section>
          )}
        </>
      )}
    </>
  );
}
