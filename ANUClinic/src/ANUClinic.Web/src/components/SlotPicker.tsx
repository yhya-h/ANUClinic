import { useState } from "react";
import type { BookingSlots } from "@/features/appointments/types";
import { addDays, formatDay, formatTime } from "@/lib/dates";

type Props = {
  data: BookingSlots;
  /** The chosen start time, or null. */
  selected: string | null;
  onSelect: (start: string | null) => void;
  /** Start time to leave out, e.g. the appointment being rescheduled. */
  exclude?: string;
};

/** Day tabs for the bookable week, then the free times of the chosen day. No doctor choice: the server assigns one. */
export default function SlotPicker({ data, selected, onSelect, exclude }: Props) {
  const days = [];
  for (let d = data.from; d <= data.to; d = addDays(d, 1)) {
    const slots = (data.days.find((x) => x.date === d)?.slots ?? []).filter((s) => s.start !== exclude);
    days.push({ date: d, slots });
  }

  const firstWithSlots = days.find((d) => d.slots.length > 0)?.date ?? null;
  const [picked, setPicked] = useState<string | null>(null);
  const activeDate = picked && days.some((d) => d.date === picked) ? picked : firstWithSlots;
  const active = days.find((d) => d.date === activeDate);

  if (!firstWithSlots) {
    return <p className="empty">No free times are left this week. New times appear when the doctors publish them.</p>;
  }

  return (
    <div>
      <div className="day-tabs" role="tablist" aria-label="Day">
        {days.map((d) => (
          <button
            key={d.date}
            type="button"
            role="tab"
            className="day-tab"
            aria-selected={d.date === activeDate}
            disabled={d.slots.length === 0}
            onClick={() => {
              setPicked(d.date);
              onSelect(null);
            }}
          >
            <span className="day-tab-name">{formatDay(d.date)}</span>
            <span className="day-tab-count">{d.slots.length ? `${d.slots.length} free` : "No times"}</span>
          </button>
        ))}
      </div>

      <div className="slots">
        {active?.slots.map((s) => (
          <button
            key={s.start}
            type="button"
            className="slot"
            aria-pressed={selected === s.start}
            onClick={() => onSelect(s.start)}
          >
            {formatTime(s.start)}
          </button>
        ))}
      </div>
    </div>
  );
}
