import { useState, type SubmitEvent } from "react";
import { useNavigate } from "react-router-dom";
import ErrorAlert from "@/components/ErrorAlert";
import PageHeader from "@/components/PageHeader";
import SlotPicker, { type SlotSelection } from "@/components/SlotPicker";
import { useSubmit } from "@/hooks/useSubmit";
import { formatDate, formatTime } from "@/lib/dates";
import { bookAppointment } from "../api";

export default function BookAppointment() {
  const [selection, setSelection] = useState<SlotSelection>(null);
  const [reason, setReason] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const { errors, loading, submit } = useSubmit();
  const navigate = useNavigate();

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    if (!selection) return;
    await submit(
      async () => {
        await bookAppointment({
          doctorId: selection.doctorId,
          start: selection.start,
          reason: reason.trim() || undefined,
        });
        navigate("/patient/appointments", { state: { message: "Your appointment is booked." } });
      },
      (err) => {
        // Someone else took the slot first: refresh the list so it disappears.
        if (err.status === 409) {
          setSelection(null);
          setRefreshKey((k) => k + 1);
        }
      }
    );
  }

  return (
    <>
      <PageHeader title="Book an appointment" subtitle="Choose a doctor, a day and a time." />

      <form className="panel" onSubmit={handleSubmit}>
        <SlotPicker selected={selection} onSelect={setSelection} refreshKey={refreshKey} />

        {selection && (
          <>
            <div className="field" style={{ marginTop: 20 }}>
              <label htmlFor="reason">Reason for the visit (optional)</label>
              <textarea
                id="reason"
                rows={3}
                maxLength={500}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Anything the doctor should know beforehand"
              />
            </div>
            <ErrorAlert errors={errors} />
            <div className="form-actions">
              <span className="muted">
                {formatDate(selection.start)} at {formatTime(selection.start)}
              </span>
              <button type="submit" className="btn" disabled={loading}>
                {loading ? "Booking…" : "Confirm booking"}
              </button>
            </div>
          </>
        )}
      </form>
    </>
  );
}
