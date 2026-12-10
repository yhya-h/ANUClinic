import { useState, type SubmitEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import BookingWindowNotice from "@/components/BookingWindowNotice";
import ErrorAlert from "@/components/ErrorAlert";
import PageHeader from "@/components/PageHeader";
import SlotPicker from "@/components/SlotPicker";
import { useClinic } from "@/features/clinic/useClinic";
import { getMyProfile } from "@/features/profile/api";
import { useFetch } from "@/hooks/useFetch";
import { useSubmit } from "@/hooks/useSubmit";
import { formatDate, formatTime } from "@/lib/dates";
import { bookAppointment, findUpcoming, listSlots, myAppointments } from "../api";

const REASON_MIN = 10;

export default function BookAppointment() {
  const clinic = useClinic();
  const profile = useFetch(getMyProfile, "profile");
  const mine = useFetch(myAppointments, "mine");
  const [refreshKey, setRefreshKey] = useState(0);
  const slots = useFetch(listSlots, `slots|${refreshKey}`);

  const [selected, setSelected] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const { errors, loading, submit } = useSubmit();
  const navigate = useNavigate();

  const upcoming = mine.data ? findUpcoming(mine.data, clinic.now()) : null;
  const isOpen = clinic.info ? clinic.isBookingOpen : (slots.data?.isOpen ?? false);
  const reasonOk = reason.trim().length >= REASON_MIN;

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    if (!selected || !reasonOk) return;
    await submit(
      async () => {
        const a = await bookAppointment({ start: selected, reason: reason.trim() });
        navigate("/patient/appointments", {
          state: { message: `Booked for ${formatDate(a.start)} at ${formatTime(a.start)} with ${a.doctorName}.` },
        });
      },
      (err) => {
        // Someone else took the time first: refresh the list so it disappears.
        if (err.status === 409) {
          setSelected(null);
          setRefreshKey((k) => k + 1);
        }
      }
    );
  }

  const header = <PageHeader title="Book an appointment" subtitle="Tell us what's wrong, then pick a time this week." />;
  const loadErrors = [...profile.error, ...mine.error, ...slots.error, ...clinic.error];

  if (profile.loading || mine.loading || (slots.loading && !slots.data)) {
    return (
      <>
        {header}
        <ErrorAlert errors={loadErrors} />
        <section className="panel">
          <p className="empty">Loading…</p>
        </section>
      </>
    );
  }

  if (!profile.data) {
    return (
      <>
        {header}
        <section className="panel callout">
          <h2 className="panel-title">First, your health profile</h2>
          <p className="muted">
            Before your first booking, tell the clinic your date of birth, allergies, medications and any chronic
            conditions. It takes a minute and you only do it once.
          </p>
          <div className="form-actions">
            <Link to="/patient/profile?next=/patient/book" className="btn">
              Fill in my profile
            </Link>
          </div>
        </section>
      </>
    );
  }

  if (upcoming) {
    return (
      <>
        {header}
        <section className="panel callout">
          <h2 className="panel-title">You already have an appointment</h2>
          <p>
            <strong>
              {formatDate(upcoming.start)} at {formatTime(upcoming.start)}
            </strong>{" "}
            <span className="muted">with {upcoming.doctorName}</span>
          </p>
          <p className="muted">You can hold one upcoming appointment at a time. Reschedule or cancel it from My appointments.</p>
          <div className="form-actions">
            <Link to="/patient/appointments" className="btn">
              Go to my appointment
            </Link>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      {header}
      {slots.data && (
        <BookingWindowNotice isOpen={isOpen} opensAt={slots.data.opensAt} closesAt={slots.data.closesAt} />
      )}
      <ErrorAlert errors={loadErrors} />

      <form className="panel" onSubmit={handleSubmit}>
        <h2 className="panel-title">
          <span className="step">1</span> Describe your situation
        </h2>
        <div className="field">
          <label htmlFor="reason">What's wrong, and since when?</label>
          <textarea
            id="reason"
            rows={4}
            minLength={REASON_MIN}
            maxLength={1000}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Sore throat and fever since yesterday, no other symptoms."
            required
          />
          <span className="field-hint">
            The doctor reads this before you arrive. At least {REASON_MIN} characters.
          </span>
        </div>

        <h2 className="panel-title" style={{ marginTop: 28 }}>
          <span className="step">2</span> Pick a time
        </h2>
        {slots.data && <SlotPicker data={slots.data} selected={selected} onSelect={setSelected} />}

        <ErrorAlert errors={errors} />
        <div className="form-actions">
          {selected && (
            <span className="muted">
              {formatDate(selected)} at {formatTime(selected)}
            </span>
          )}
          <button type="submit" className="btn" disabled={loading || !selected || !reasonOk || !isOpen}>
            {loading ? "Booking…" : "Confirm booking"}
          </button>
        </div>
      </form>
    </>
  );
}
