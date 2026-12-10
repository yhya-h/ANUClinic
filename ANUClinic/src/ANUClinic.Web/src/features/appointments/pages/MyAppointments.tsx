import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import ErrorAlert from "@/components/ErrorAlert";
import PageHeader from "@/components/PageHeader";
import SlotPicker, { type SlotSelection } from "@/components/SlotPicker";
import StatusBadge from "@/components/StatusBadge";
import { useFetch } from "@/hooks/useFetch";
import { useSubmit } from "@/hooks/useSubmit";
import { formatDate, formatTime, isFuture } from "@/lib/dates";
import { cancelAppointment, myAppointments, rescheduleAppointment } from "../api";
import type { Appointment } from "../types";

export default function MyAppointments() {
  const list = useFetch(myAppointments, "mine");
  const { errors, loading, submit } = useSubmit();
  const location = useLocation();
  const message = location.state?.message as string | undefined;

  const [rescheduling, setRescheduling] = useState<Appointment | null>(null);
  const [selection, setSelection] = useState<SlotSelection>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const all = list.data ?? [];
  const upcoming = all.filter((a) => a.status === "Booked" && isFuture(a.start));
  const past = all.filter((a) => !upcoming.includes(a)).reverse();

  async function handleCancel(a: Appointment) {
    if (!confirm(`Cancel your appointment with ${a.doctorName} on ${formatDate(a.start)}?`)) return;
    await submit(async () => {
      await cancelAppointment(a.id);
      list.reload();
    });
  }

  async function handleReschedule() {
    if (!rescheduling || !selection) return;
    await submit(
      async () => {
        await rescheduleAppointment(rescheduling.id, selection.start);
        setRescheduling(null);
        setSelection(null);
        list.reload();
      },
      (err) => {
        if (err.status === 409) {
          setSelection(null);
          setRefreshKey((k) => k + 1);
        }
      }
    );
  }

  return (
    <>
      <PageHeader title="My appointments">
        <Link to="/patient/book" className="btn">
          Book new
        </Link>
      </PageHeader>

      {message && (
        <div className="ac-alert ac-alert-ok" role="status">
          {message}
        </div>
      )}
      <ErrorAlert errors={[...list.error, ...errors]} />

      {rescheduling && (
        <section className="panel">
          <h2 className="panel-title">
            Reschedule with {rescheduling.doctorName} (now {formatDate(rescheduling.start)},{" "}
            {formatTime(rescheduling.start)})
          </h2>
          <SlotPicker
            selected={selection}
            onSelect={setSelection}
            fixedDoctorId={rescheduling.doctorId}
            refreshKey={refreshKey}
          />
          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setRescheduling(null)}>
              Keep current time
            </button>
            <button type="button" className="btn" disabled={!selection || loading} onClick={handleReschedule}>
              Move appointment
            </button>
          </div>
        </section>
      )}

      <section className="panel">
        <h2 className="panel-title">Upcoming</h2>
        {upcoming.length === 0 ? (
          <p className="empty">Nothing booked. <Link to="/patient/book">Book an appointment</Link></p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>When</th>
                  <th>Doctor</th>
                  <th>Reason</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {upcoming.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <strong>{formatDate(a.start)}</strong>
                      <div className="muted">{formatTime(a.start)}</div>
                    </td>
                    <td>{a.doctorName}</td>
                    <td>{a.reason ?? "—"}</td>
                    <td>
                      <div className="row-actions">
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setRescheduling(a); setSelection(null); }}>
                          Reschedule
                        </button>
                        <button type="button" className="btn btn-danger btn-sm" disabled={loading} onClick={() => handleCancel(a)}>
                          Cancel
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {past.length > 0 && (
        <section className="panel">
          <h2 className="panel-title">Past and cancelled</h2>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>When</th>
                  <th>Doctor</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {past.map((a) => (
                  <tr key={a.id}>
                    <td>
                      {formatDate(a.start)} <span className="muted">{formatTime(a.start)}</span>
                    </td>
                    <td>{a.doctorName}</td>
                    <td>
                      <StatusBadge status={a.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}
