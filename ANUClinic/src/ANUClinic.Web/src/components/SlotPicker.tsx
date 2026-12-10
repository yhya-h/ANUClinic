import { useState } from "react";
import { listDoctors, listSlots } from "@/features/appointments/api";
import type { Slot } from "@/features/appointments/types";
import { useFetch } from "@/hooks/useFetch";
import { formatTime, todayISO } from "@/lib/dates";
import ErrorAlert from "./ErrorAlert";

export type SlotSelection = { doctorId: string; start: string } | null;

type Props = {
  selected: SlotSelection;
  onSelect: (selection: SlotSelection) => void;
  /** Lock the picker to one doctor (used when rescheduling). */
  fixedDoctorId?: string;
  /** Change this to re-fetch the slots, e.g. after a booking. */
  refreshKey?: number;
};

/** Doctor + date + free time slots. Used by patients, and by staff booking on behalf of a patient. */
export default function SlotPicker({ selected, onSelect, fixedDoctorId, refreshKey = 0 }: Props) {
  const doctors = useFetch(listDoctors, "doctors");
  const [pickedDoctor, setPickedDoctor] = useState("");
  const [date, setDate] = useState(todayISO());

  const doctorId = fixedDoctorId ?? (pickedDoctor || doctors.data?.[0]?.id || "");
  const slots = useFetch<Slot[]>(
    () => (doctorId ? listSlots(doctorId, date) : Promise.resolve([])),
    `${doctorId}|${date}|${refreshKey}`
  );

  let body;
  if (!fixedDoctorId && doctors.loading) {
    body = <p className="empty">Loading…</p>;
  } else if (!doctorId) {
    body = <p className="empty">No doctors are available yet.</p>;
  } else if (slots.loading) {
    body = <p className="empty">Loading…</p>;
  } else if (!slots.data?.length) {
    body = <p className="empty">No free times on this day. Try another date.</p>;
  } else {
    body = (
      <div className="slots">
        {slots.data.map((s) => (
          <button
            key={s.start}
            type="button"
            className="slot"
            aria-pressed={selected?.doctorId === doctorId && selected.start === s.start}
            onClick={() => onSelect({ doctorId, start: s.start })}
          >
            {formatTime(s.start)}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div>
      <div className="form-grid">
        {!fixedDoctorId && (
          <div className="field">
            <label htmlFor="sp-doctor">Doctor</label>
            <select
              id="sp-doctor"
              value={doctorId}
              onChange={(e) => {
                setPickedDoctor(e.target.value);
                onSelect(null);
              }}
            >
              {doctors.data?.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.fullName} · {d.specialty}
                </option>
              ))}
            </select>
          </div>
        )}
        <div className="field">
          <label htmlFor="sp-date">Date</label>
          <input
            id="sp-date"
            type="date"
            min={todayISO()}
            value={date}
            onChange={(e) => {
              if (!e.target.value) return;
              setDate(e.target.value);
              onSelect(null);
            }}
          />
        </div>
      </div>

      <ErrorAlert errors={[...doctors.error, ...slots.error]} />
      <h3 className="section-title">Available times</h3>
      {body}
    </div>
  );
}
