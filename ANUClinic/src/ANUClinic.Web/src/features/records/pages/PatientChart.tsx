import { useState, type SubmitEvent } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import ErrorAlert from "@/components/ErrorAlert";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import VisitRecordButton from "@/components/VisitRecordButton";
import type { Appointment } from "@/features/appointments/types";
import { useClinic } from "@/features/clinic/useClinic";
import { updatePatientDetails } from "@/features/profile/api";
import MedicalFields from "@/features/profile/components/MedicalFields";
import type { StudentProfile } from "@/features/profile/types";
import { markNoShow } from "@/features/schedule/api";
import { useFetch } from "@/hooks/useFetch";
import { useSubmit } from "@/hooks/useSubmit";
import { addMinutesToTime, formatDate, formatTime } from "@/lib/dates";
import EntryForm from "../components/EntryForm";
import EntryList from "../components/EntryList";
import { patientChart } from "../api";

/**
 * The doctor's page for one student: this visit (situation, no-show), health profile,
 * the record and prescription form, and the full history.
 */
export default function PatientChart() {
  const { patientId = "" } = useParams();
  const [params] = useSearchParams();
  const appointmentId = Number(params.get("appointment")) || null;

  const clinic = useClinic();
  const chart = useFetch(() => patientChart(patientId), patientId);
  const data = chart.data;
  const visit = data?.appointments.find((a) => a.id === appointmentId);
  const existing = data?.entries.find((e) => e.appointmentId === appointmentId);
  // Same rule as the API for doctors: only during the slot, never for cancelled or no-show visits.
  const now = clinic.now();
  const recordable = visit && visit.status !== "Cancelled" && visit.status !== "NoShow";
  const inSlot = visit && now >= new Date(visit.start) && now < new Date(visit.end);

  return (
    <>
      <PageHeader
        title={data?.patientName ?? "Student"}
        subtitle={data ? [data.profile ? `${data.profile.age} years old` : null, data.email].filter(Boolean).join(" · ") : undefined}
      >
        <Link to="/doctor/appointments" className="btn btn-secondary">
          ← Back to appointments
        </Link>
      </PageHeader>

      <ErrorAlert errors={[...chart.error, ...clinic.error]} />
      {chart.loading && !data && (
        <section className="panel">
          <p className="empty">Loading…</p>
        </section>
      )}

      {data && (
        <>
          <div className="chart-grid">
            {visit ? (
              <VisitPanel
                key={visit.id}
                visit={visit}
                noShowAfterMinutes={data.noShowAfterMinutes}
                now={clinic.now()}
                onChanged={chart.reload}
              />
            ) : (
              <section className="panel">
                <h2 className="panel-title">This visit</h2>
                <p className="muted">Open a student from your appointments list to record a visit.</p>
              </section>
            )}
            <ProfilePanel key={data.profile?.updatedAt ?? "none"} patientId={patientId} profile={data.profile} onSaved={chart.reload} />
          </div>

          {visit && recordable && inSlot && (
            <EntryForm key={visit.id} appointmentId={visit.id} existing={existing} onSaved={chart.reload} />
          )}
          {visit && recordable && !inSlot && (
            <section className="panel">
              <h2 className="panel-title">Record and prescription</h2>
              <p className="muted">
                {now < new Date(visit.start)
                  ? `You can write the record during the visit, ${formatTime(visit.start)}–${formatTime(visit.end)}.`
                  : "The visit has ended, so the record is read-only. An admin can still change it."}
              </p>
            </section>
          )}

          <section className="panel">
            <h2 className="panel-title">Medical history</h2>
            <EntryList entries={data.entries} />
          </section>

          {data.appointments.length > 0 && (
            <section className="panel">
              <h2 className="panel-title">Appointments</h2>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>When</th>
                      <th>Doctor</th>
                      <th>Situation</th>
                      <th>Status</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {data.appointments.map((a) => (
                      <tr key={a.id} className={a.id === appointmentId ? "row-next" : undefined}>
                        <td>
                          {formatDate(a.start)} <span className="muted">{formatTime(a.start)}</span>
                        </td>
                        <td>{a.doctorName}</td>
                        <td className="cell-clip" title={a.reason}>
                          {a.reason}
                        </td>
                        <td>
                          <StatusBadge status={a.status} />
                        </td>
                        <td>
                          <div className="row-actions">
                            <VisitRecordButton appointment={a} />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}
    </>
  );
}

type VisitProps = { visit: Appointment; noShowAfterMinutes: number; now: Date; onChanged: () => void };

function VisitPanel({ visit, noShowAfterMinutes, now, onChanged }: VisitProps) {
  const { errors, loading, submit } = useSubmit();
  const noShowFrom = new Date(new Date(visit.start).getTime() + noShowAfterMinutes * 60_000);
  const canMarkNoShow = visit.status === "Booked" && now >= noShowFrom;

  async function handleNoShow() {
    if (!confirm("Mark this student as a no-show?")) return;
    await submit(async () => {
      await markNoShow(visit.id);
      onChanged();
    });
  }

  return (
    <section className="panel">
      <div className="panel-head">
        <h2 className="panel-title">This visit</h2>
        <StatusBadge status={visit.status} />
      </div>
      <div className="upcoming-when">
        {formatDate(visit.start)} · {formatTime(visit.start)}–{formatTime(visit.end)}
      </div>
      <h3 className="section-title">Situation, in the student's words</h3>
      <p className="quote">{visit.reason}</p>

      <ErrorAlert errors={errors} />
      {visit.status === "Booked" && (
        <div className="form-actions">
          {!canMarkNoShow && (
            <span className="muted">No-show can be marked from {addMinutesToTime(visit.start, noShowAfterMinutes)}</span>
          )}
          <button type="button" className="btn btn-danger" disabled={!canMarkNoShow || loading} onClick={handleNoShow}>
            Mark no-show
          </button>
        </div>
      )}
      {visit.status === "NoShow" && (
        <p className="muted">
          Marked as a no-show, so no record or prescription can be added for this visit.
        </p>
      )}
    </section>
  );
}

type ProfileProps = { patientId: string; profile: StudentProfile | null; onSaved: () => void };

function ProfilePanel({ patientId, profile, onSaved }: ProfileProps) {
  const [details, setDetails] = useState({
    allergies: profile?.allergies ?? "",
    medications: profile?.medications ?? "",
    chronicConditions: profile?.chronicConditions ?? "",
  });
  const [editing, setEditing] = useState(false);
  const { errors, loading, submit } = useSubmit();

  if (!profile) {
    return (
      <section className="panel">
        <h2 className="panel-title">Health profile</h2>
        <p className="muted">The student hasn't filled in a profile yet.</p>
      </section>
    );
  }

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    await submit(async () => {
      await updatePatientDetails(patientId, details);
      setEditing(false);
      onSaved();
    });
  }

  return (
    <form className="panel" onSubmit={handleSubmit}>
      <div className="panel-head">
        <h2 className="panel-title">Health profile</h2>
        {!editing && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditing(true)}>
            Edit
          </button>
        )}
      </div>
      <dl className="entry-body profile-list">
        <dt>Age</dt>
        <dd>
          {profile.age} <span className="muted">(born {formatDate(`${profile.dateOfBirth}T00:00:00`)})</span>
        </dd>
        {!editing && (
          <>
            <dt>Allergies</dt>
            <dd className={profile.allergies ? "flag" : undefined}>{profile.allergies || "None"}</dd>
            <dt>Medications</dt>
            <dd>{profile.medications || "None"}</dd>
            <dt>Chronic</dt>
            <dd>{profile.chronicConditions || "None"}</dd>
          </>
        )}
      </dl>
      {editing && (
        <>
          <div style={{ marginTop: 14 }}>
            <MedicalFields idPrefix="dp" value={details} onChange={setDetails} />
          </div>
          <ErrorAlert errors={errors} />
          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setEditing(false)}>
              Cancel
            </button>
            <button type="submit" className="btn" disabled={loading}>
              {loading ? "Saving…" : "Save profile"}
            </button>
          </div>
        </>
      )}
    </form>
  );
}
