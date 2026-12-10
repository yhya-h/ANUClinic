import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import BookingWindowNotice from "@/components/BookingWindowNotice";
import ErrorAlert from "@/components/ErrorAlert";
import PageHeader from "@/components/PageHeader";
import SlotPicker from "@/components/SlotPicker";
import StatusBadge from "@/components/StatusBadge";
import { useClinic } from "@/features/clinic/useClinic";
import { useFetch } from "@/hooks/useFetch";
import { useSubmit } from "@/hooks/useSubmit";
import { formatDate, formatTime } from "@/lib/dates";
import { cancelAppointment, findUpcoming, listSlots, myAppointments, rescheduleAppointment } from "../api";

export default function MyAppointments() {
  const clinic = useClinic();
  const list = useFetch(myAppointments, "mine");
  const { errors, loading, submit } = useSubmit();
  const location = useLocation();
  const [message, setMessage] = useState(location.state?.message as string | undefined);

  const [rescheduling, setRescheduling] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const slots = useFetch(
    () => (rescheduling ? listSlots() : Promise.resolve(null)),
    `${rescheduling}|${refreshKey}`
  );

  const all = list.data ?? [];
  const upcoming = findUpcoming(all, clinic.now());
  const past = all.filter((a) => a !== upcoming).reverse();
  const isOpen = clinic.isBookingOpen;

  async function handleCancel() {
    if (!upcoming) return;
    if (!confirm(`Cancel your appointment on ${formatDate(upcoming.start)} at ${formatTime(upcoming.start)}?`)) return;
    setMessage(undefined);
    await submit(async () => {
      await cancelAppointment(upcoming.id);
      setRescheduling(false);
      setMessage("Your appointment is cancelled. The time is free for someone else.");
      list.reload();
    });
  }

  async function handleReschedule() {
    if (!upcoming || !selected) return;
    setMessage(undefined);
    await submit(
      async () => {
        const a = await rescheduleAppointment(upcoming.id, selected);
        setRescheduling(false);
        setSelected(null);
        setMessage(`Moved to ${formatDate(a.start)} at ${formatTime(a.start)} with ${a.doctorName}.`);
        list.reload();
      },
      (err) => {
        if (err.status === 409) {
          setSelected(null);
          setRefreshKey((k) => k + 1);
        }
      }
    );
  }

  return (
    <>
      <PageHeader title="My appointments">
        {!upcoming && !list.loading && (
          <Link to="/patient/book" className="btn">
            Book an appointment
          </Link>
        )}
      </PageHeader>

      {message && (
        <div className="ac-alert ac-alert-ok" role="status">
          {message}
        </div>
      )}
      <ErrorAlert errors={[...list.error, ...clinic.error, ...errors]} />

      <section className="panel">
        <h2 className="panel-title">Upcoming</h2>
        {list.loading && !list.data ? (
          <p className="empty">Loading…</p>
        ) : !upcoming ? (
          <p className="empty">
            Nothing booked. <Link to="/patient/book">Book an appointment</Link>
          </p>
        ) : (
          <>
            {clinic.info && (
              <BookingWindowNotice
                isOpen={isOpen}
                opensAt={clinic.info.bookingOpensAt}
                closesAt={clinic.info.bookingClosesAt}
              />
            )}
            <div className="upcoming">
              <div>
                <div className="upcoming-when">
                  {formatDate(upcoming.start)} · {formatTime(upcoming.start)}
                </div>
                <div className="muted">with {upcoming.doctorName}</div>
                <p className="quote">{upcoming.reason}</p>
              </div>
              <div className="row-actions">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={!isOpen || loading}
                  onClick={() => {
                    setRescheduling((r) => !r);
                    setSelected(null);
                  }}
                >
                  {rescheduling ? "Keep this time" : "Reschedule"}
                </button>
                <button type="button" className="btn btn-danger btn-sm" disabled={!isOpen || loading} onClick={handleCancel}>
                  Cancel
                </button>
              </div>
            </div>

            {rescheduling && (
              <div className="reschedule">
                <h3 className="section-title">Pick a new time</h3>
                <ErrorAlert errors={slots.error} />
                {slots.loading && !slots.data ? (
                  <p className="empty">Loading…</p>
                ) : (
                  slots.data && (
                    <SlotPicker data={slots.data} selected={selected} onSelect={setSelected} exclude={upcoming.start} />
                  )
                )}
                <div className="form-actions">
                  {selected && (
                    <span className="muted">
                      {formatDate(selected)} at {formatTime(selected)}
                    </span>
                  )}
                  <button type="button" className="btn" disabled={!selected || loading || !isOpen} onClick={handleReschedule}>
                    Move appointment
                  </button>
                </div>
              </div>
            )}
          </>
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
                  <th>Situation</th>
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
                    <td className="cell-clip">{a.reason}</td>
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
