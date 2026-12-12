import { useEffect } from "react";
import { Link } from "react-router-dom";
import ErrorAlert from "@/components/ErrorAlert";
import StatusBadge from "@/components/StatusBadge";
import VisitRecordButton from "@/components/VisitRecordButton";
import type { Appointment } from "@/features/appointments/types";
import { useFetch } from "@/hooks/useFetch";
import { formatTime } from "@/lib/dates";
import { getDashboard } from "./api";

const REFRESH_MS = 60_000;

type Props = { isAdmin: boolean };

/** Today at a glance for doctors (their own day) and admins (the whole clinic). Refreshes every minute. */
export default function StaffDashboard({ isAdmin }: Props) {
  const dash = useFetch(getDashboard, "dashboard");
  const { reload } = dash;

  useEffect(() => {
    const timer = setInterval(reload, REFRESH_MS);
    return () => clearInterval(timer);
    // reload is a new function each render but always does the same thing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const d = dash.data;
  if (!d) {
    return (
      <section className="panel">
        <ErrorAlert errors={dash.error} />
        {dash.loading && <p className="empty">Loading today…</p>}
      </section>
    );
  }

  const open = (a: Appointment) =>
    isAdmin ? `/visits/${a.id}` : `/doctor/patients/${a.patientId}?appointment=${a.id}`;
  const listLink = isAdmin ? "/admin/appointments" : "/doctor/appointments";
  const visible = d.appointments.filter((a) => a.status !== "Cancelled");
  const inProgress = d.next && new Date(d.next.start) <= new Date(d.now);

  return (
    <>
      <ErrorAlert errors={dash.error} />

      <div className="stat-row">
        <Stat label="Today" value={d.today.total} />
        <Stat label="Still to come" value={d.today.waiting} />
        <Stat label="Seen" value={d.today.completed} />
        <Stat label="No-shows today" value={d.today.noShows} warn={d.today.noShows > 0} />
        <Stat label="No-shows this week" value={d.noShowsThisWeek} />
      </div>

      {d.today.needsAction > 0 && (
        <div className="notice" role="status">
          <strong>
            {d.today.needsAction} {d.today.needsAction === 1 ? "visit has" : "visits have"} ended without a record or a
            no-show.
          </strong>{" "}
          {isAdmin ? "Open the visit record to close it." : "Mark the no-show, or ask an admin to add the record."}
        </div>
      )}

      <section className="panel callout">
        <div className="panel-head">
          <h2 className="panel-title">{inProgress ? "Now" : "Next"}</h2>
          <Link to={listLink} className="btn btn-secondary btn-sm">
            Full list
          </Link>
        </div>
        {d.next ? (
          <div className="next-card">
            <div className="next-when">
              {formatTime(d.next.start)}
              <span className="muted"> to {formatTime(d.next.end)}</span>
            </div>
            <div className="next-who">
              <strong>{d.next.patientName}</strong>
              {isAdmin && <span className="muted"> with {d.next.doctorName}</span>}
              <p className="next-reason">{d.next.reason}</p>
            </div>
            <Link to={open(d.next)} className="btn btn-sm">
              Open
            </Link>
          </div>
        ) : (
          <p className="muted" style={{ margin: 0 }}>
            {d.today.total ? "No more patients today." : "No appointments today."}
          </p>
        )}
      </section>

      {isAdmin && d.doctors.length > 0 && (
        <section className="panel">
          <h2 className="panel-title">Doctors today</h2>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Doctor</th>
                  <th>Booked</th>
                  <th>Seen</th>
                  <th>No-shows</th>
                  <th>Next</th>
                </tr>
              </thead>
              <tbody>
                {d.doctors.map((doc) => (
                  <tr key={doc.doctorId}>
                    <td>{doc.doctorName}</td>
                    <td>{doc.counts.total}</td>
                    <td>{doc.counts.completed}</td>
                    <td>{doc.counts.noShows}</td>
                    <td>{doc.next ? `${formatTime(doc.next.start)}, ${doc.next.patientName}` : <span className="muted">Done</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="panel">
        <h2 className="panel-title">Today's patients</h2>
        {!visible.length ? (
          <p className="empty">No appointments today.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Student</th>
                  {isAdmin && <th>Doctor</th>}
                  <th>Situation</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {visible.map((a) => (
                  <tr key={a.id} className={a.id === d.next?.id ? "row-next" : undefined}>
                    <td>
                      <strong>{formatTime(a.start)}</strong>
                    </td>
                    <td>
                      {a.patientName}
                      {a.id === d.next?.id && <div className="next-tag">{inProgress ? "Now" : "Next"}</div>}
                    </td>
                    {isAdmin && <td>{a.doctorName}</td>}
                    <td className="cell-clip" title={a.reason}>
                      {a.reason}
                    </td>
                    <td>
                      <StatusBadge status={a.status} />
                    </td>
                    <td>
                      <div className="row-actions">
                        <VisitRecordButton appointment={a} />
                        {!isAdmin && (
                          <Link to={open(a)} className="btn btn-sm">
                            Open
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}

function Stat({ label, value, warn }: { label: string; value: number; warn?: boolean }) {
  return (
    <div className={`stat${warn ? " stat-warn" : ""}`}>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}
