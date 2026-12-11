import { useState } from "react";
import { Link } from "react-router-dom";
import ErrorAlert from "@/components/ErrorAlert";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import VisitRecordButton from "@/components/VisitRecordButton";
import { useClinic } from "@/features/clinic/useClinic";
import { useFetch } from "@/hooks/useFetch";
import { addDays, formatDate, formatTime, toISODate } from "@/lib/dates";
import { appointmentsOn } from "../api";

export default function DayAppointments() {
  const clinic = useClinic();
  const today = clinic.info?.today ?? toISODate(clinic.now());
  const [picked, setPicked] = useState<string | null>(null);
  const date = picked ?? today;
  const list = useFetch(() => appointmentsOn(date), date);

  // The first student still waiting today: call them in when the room is free, even if early.
  const now = clinic.now();
  const next = date === today ? list.data?.find((a) => a.status === "Booked" && new Date(a.end) > now) : undefined;

  return (
    <>
      <PageHeader title="Appointments" subtitle={formatDate(`${date}T00:00:00`)}>
        <div className="day-nav">
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPicked(addDays(date, -1))}>
            ← Previous
          </button>
          <input type="date" aria-label="Day" value={date} onChange={(e) => e.target.value && setPicked(e.target.value)} />
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPicked(addDays(date, 1))}>
            Next →
          </button>
          <button type="button" className="btn btn-sm" onClick={() => setPicked(null)}>
            Today
          </button>
        </div>
      </PageHeader>

      <section className="panel">
        <ErrorAlert errors={[...clinic.error, ...list.error]} />
        {list.loading && !list.data ? (
          <p className="empty">Loading…</p>
        ) : !list.data?.length ? (
          <p className="empty">No appointments on this day.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Student</th>
                  <th>Situation</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {list.data.map((a) => (
                  <tr key={a.id} className={a.id === next?.id ? "row-next" : undefined}>
                    <td>
                      <strong>{formatTime(a.start)}</strong>
                      <div className="muted">to {formatTime(a.end)}</div>
                    </td>
                    <td>
                      {a.patientName}
                      {a.id === next?.id && <div className="next-tag">Next</div>}
                    </td>
                    <td className="cell-clip" title={a.reason}>
                      {a.reason}
                    </td>
                    <td>
                      <StatusBadge status={a.status} />
                    </td>
                    <td>
                      <div className="row-actions">
                        <VisitRecordButton appointment={a} />
                        <Link to={`/doctor/patients/${a.patientId}?appointment=${a.id}`} className="btn btn-sm">
                          Open
                        </Link>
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
