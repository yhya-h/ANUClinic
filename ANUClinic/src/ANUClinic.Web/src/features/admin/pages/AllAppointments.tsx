import { useState, type SubmitEvent } from "react";
import ErrorAlert from "@/components/ErrorAlert";
import PageHeader from "@/components/PageHeader";
import SlotPicker, { type SlotSelection } from "@/components/SlotPicker";
import StatusBadge from "@/components/StatusBadge";
import { bookAppointment, cancelAppointment, listDoctors } from "@/features/appointments/api";
import type { Appointment } from "@/features/appointments/types";
import { useFetch } from "@/hooks/useFetch";
import { useSubmit } from "@/hooks/useSubmit";
import { formatDate, formatTime, isFuture } from "@/lib/dates";
import { listAllAppointments, listPatients } from "../api";

export default function AllAppointments() {
  const [doctorFilter, setDoctorFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const doctors = useFetch(listDoctors, "doctors");
  const list = useFetch(
    () => listAllAppointments({ doctorId: doctorFilter, date: dateFilter }),
    `${doctorFilter}|${dateFilter}`
  );
  const patientList = useFetch(listPatients, "patients");
  const patients = patientList.data ?? [];

  const cancel = useSubmit();
  const book = useSubmit();
  const [patientId, setPatientId] = useState("");
  const [selection, setSelection] = useState<SlotSelection>(null);
  const [reason, setReason] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [booked, setBooked] = useState(false);
  const chosenPatient = patientId || patients[0]?.id || "";

  async function handleCancel(a: Appointment) {
    if (!confirm(`Cancel ${a.patientName}'s appointment on ${formatDate(a.start)} at ${formatTime(a.start)}?`)) return;
    await cancel.submit(async () => {
      await cancelAppointment(a.id);
      list.reload();
      setRefreshKey((k) => k + 1);
    });
  }

  async function handleBook(e: SubmitEvent) {
    e.preventDefault();
    if (!selection || !chosenPatient) return;
    setBooked(false);
    await book.submit(
      async () => {
        await bookAppointment({
          doctorId: selection.doctorId,
          start: selection.start,
          reason: reason.trim() || undefined,
          patientId: chosenPatient,
        });
        setBooked(true);
        setSelection(null);
        setReason("");
        setRefreshKey((k) => k + 1);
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

        <ErrorAlert errors={[...list.error, ...cancel.errors]} />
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
                  <th>Patient</th>
                  <th>Doctor</th>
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
                    <td>
                      <StatusBadge status={a.status} />
                    </td>
                    <td>
                      <div className="row-actions">
                        {a.status === "Booked" && isFuture(a.start) && (
                          <button type="button" className="btn btn-danger btn-sm" disabled={cancel.loading} onClick={() => handleCancel(a)}>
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

      <form className="panel" onSubmit={handleBook}>
        <h2 className="panel-title">Book for a patient</h2>
        <div className="field" style={{ maxWidth: 360, marginBottom: 20 }}>
          <label htmlFor="b-patient">Patient</label>
          <select id="b-patient" value={chosenPatient} onChange={(e) => setPatientId(e.target.value)}>
            {patients.length === 0 && <option value="">No patients yet</option>}
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.fullName} ({p.email})
              </option>
            ))}
          </select>
        </div>

        <SlotPicker selected={selection} onSelect={setSelection} refreshKey={refreshKey} />

        {selection && (
          <>
            <div className="field" style={{ marginTop: 20 }}>
              <label htmlFor="b-reason">Reason (optional)</label>
              <input id="b-reason" maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} />
            </div>
            <ErrorAlert errors={book.errors} />
            <div className="form-actions">
              <span className="muted">
                {formatDate(selection.start)} at {formatTime(selection.start)}
              </span>
              <button type="submit" className="btn" disabled={book.loading || !chosenPatient}>
                {book.loading ? "Booking…" : "Book appointment"}
              </button>
            </div>
          </>
        )}
        {booked && !selection && (
          <div className="ac-alert ac-alert-ok" role="status">
            Appointment booked.
          </div>
        )}
      </form>
    </>
  );
}
