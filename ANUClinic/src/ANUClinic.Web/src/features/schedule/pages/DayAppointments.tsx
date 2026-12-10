import { useState } from "react";
import { Link } from "react-router-dom";
import ErrorAlert from "@/components/ErrorAlert";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import { useFetch } from "@/hooks/useFetch";
import { addDays, formatDate, formatTime, todayISO } from "@/lib/dates";
import { appointmentsOn } from "../api";

export default function DayAppointments() {
  const [date, setDate] = useState(todayISO());
  const list = useFetch(() => appointmentsOn(date), date);
  const canRecord = date <= todayISO();

  return (
    <>
      <PageHeader title="Appointments" subtitle={formatDate(`${date}T00:00:00`)}>
        <div className="day-nav">
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setDate(addDays(date, -1))}>
            ← Previous
          </button>
          <input type="date" aria-label="Day" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} />
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setDate(addDays(date, 1))}>
            Next →
          </button>
          <button type="button" className="btn btn-sm" onClick={() => setDate(todayISO())}>
            Today
          </button>
        </div>
      </PageHeader>

      <section className="panel">
        <ErrorAlert errors={list.error} />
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
                  <th>Patient</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {list.data.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <strong>{formatTime(a.start)}</strong>
                      <div className="muted">to {formatTime(a.end)}</div>
                    </td>
                    <td>{a.patientName}</td>
                    <td>{a.reason ?? "—"}</td>
                    <td>
                      <StatusBadge status={a.status} />
                    </td>
                    <td>
                      <div className="row-actions">
                        <Link to={`/doctor/patients/${a.patientId}`} className="btn btn-secondary btn-sm">
                          History
                        </Link>
                        {canRecord && (
                          <Link to={`/doctor/patients/${a.patientId}?appointment=${a.id}`} className="btn btn-sm">
                            {a.status === "Completed" ? "Edit record" : "Record visit"}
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
