import { useState } from "react";
import ErrorAlert from "@/components/ErrorAlert";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import VisitRecordButton from "@/components/VisitRecordButton";
import { cancelAppointment } from "@/features/appointments/api";
import type { Appointment } from "@/features/appointments/types";
import { useFetch } from "@/hooks/useFetch";
import { useSubmit } from "@/hooks/useSubmit";
import { formatDate, formatTime, isFuture } from "@/lib/dates";
import { listAllAppointments, listDoctors } from "../api";

export default function AllAppointments() {
  const [doctorFilter, setDoctorFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const doctors = useFetch(listDoctors, "doctors");
  const list = useFetch(
    () => listAllAppointments({ doctorId: doctorFilter, date: dateFilter }),
    `${doctorFilter}|${dateFilter}`
  );
  const cancel = useSubmit();

  async function handleCancel(a: Appointment) {
    if (!confirm(`Cancel ${a.patientName}'s appointment on ${formatDate(a.start)} at ${formatTime(a.start)}?`)) return;
    await cancel.submit(async () => {
      await cancelAppointment(a.id);
      list.reload();
    });
  }

  return (
    <>
      <PageHeader
        title="Clinic appointments"
        subtitle={dateFilter ? formatDate(`${dateFilter}T00:00:00`) : "Everything from today onward"}
      />

      <section className="panel">
        <div className="form-grid">
          <div className="field">
            <label htmlFor="f-doctor">Doctor</label>
            <select id="f-doctor" value={doctorFilter} onChange={(e) => setDoctorFilter(e.target.value)}>
              <option value="">All doctors</option>
              {doctors.data?.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.fullName}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="f-date">Day</label>
            <input id="f-date" type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} />
          </div>
          {dateFilter && (
            <button type="button" className="btn btn-secondary" onClick={() => setDateFilter("")}>
              Clear day
            </button>
          )}
        </div>

        <ErrorAlert errors={[...doctors.error, ...list.error, ...cancel.errors]} />
        {list.loading && !list.data ? (
          <p className="empty">Loading…</p>
        ) : !list.data?.length ? (
          <p className="empty">No appointments found.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>When</th>
                  <th>Student</th>
                  <th>Doctor</th>
                  <th>Situation</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {list.data.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <strong>{formatDate(a.start)}</strong>
                      <div className="muted">{formatTime(a.start)}</div>
                    </td>
                    <td>{a.patientName}</td>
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
                        {a.status === "Booked" && isFuture(a.start) && (
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            disabled={cancel.loading}
                            onClick={() => handleCancel(a)}
                          >
                            Cancel
                          </button>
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
