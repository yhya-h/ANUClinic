import { useState, type SubmitEvent } from "react";
import ErrorAlert from "@/components/ErrorAlert";
import PageHeader from "@/components/PageHeader";
import { useClinic } from "@/features/clinic/useClinic";
import { useFetch } from "@/hooks/useFetch";
import { useSubmit } from "@/hooks/useSubmit";
import { addDays, formatDay, toISODate, weekDates, weekStartOf, weekdayName } from "@/lib/dates";
import { copyPreviousWeek, deleteAvailability, listAvailability, publishAvailability, updateAvailability } from "../api";
import type { AvailabilityBlock } from "../types";

const SLOT_OPTIONS = [10, 15, 20, 30, 45, 60];
const FRIDAY = 6; // index in a Saturday-first week

export default function ManageSchedule() {
  const clinic = useClinic();
  const today = clinic.info?.today ?? toISODate(clinic.now());
  // Default to the week students are booking: on Friday that is the coming week.
  const defaultWeek = clinic.info ? addDays(clinic.info.bookableTo, -6) : weekStartOf(today);
  const [chosenWeek, setChosenWeek] = useState<string | null>(null);
  const weekStart = chosenWeek ?? defaultWeek;
  const dates = weekDates(weekStart);

  const blocks = useFetch(() => listAvailability(dates[0], dates[6]), `${weekStart}`);
  const { errors, loading, submit } = useSubmit();
  const [message, setMessage] = useState<string | null>(null);

  const [editing, setEditing] = useState<AvailabilityBlock | null>(null);
  const [ticked, setTicked] = useState<string[] | null>(null);
  const [start, setStart] = useState("09:00");
  const [end, setEnd] = useState("13:00");
  const [slot, setSlot] = useState("20");

  // Saturday to Thursday by default, leaving out days that have passed.
  const defaultTicks = dates.filter((d, i) => i !== FRIDAY && d >= today);
  const tickedDates = ticked ?? defaultTicks;

  function changeWeek(days: number) {
    setChosenWeek(addDays(weekStart, days));
    setTicked(null);
    setEditing(null);
    setMessage(null);
  }

  function toggle(date: string) {
    setTicked(tickedDates.includes(date) ? tickedDates.filter((d) => d !== date) : [...tickedDates, date]);
  }

  function startEdit(b: AvailabilityBlock) {
    setEditing(b);
    setStart(b.startTime);
    setEnd(b.endTime);
    setSlot(String(b.slotMinutes));
    setMessage(null);
  }

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();//dont reload the page by default
    setMessage(null); // clear any previous message
    const hours = { startTime: start, endTime: end, slotMinutes: Number(slot) };
    await submit(async () => {
      if (editing) {
        await updateAvailability(editing.id, hours);
        setMessage(`${formatDay(editing.date)} updated.`);
        setEditing(null);
      } else {
        const created = await publishAvailability({ ...hours, dates: tickedDates });
        setMessage(`Published ${created.length} ${created.length === 1 ? "day" : "days"}. Students can book them now.`);
      }
      blocks.reload();
    });
  }

  async function handleDelete(b: AvailabilityBlock) {
    if (!confirm(`Remove ${b.startTime}–${b.endTime} on ${formatDay(b.date)}? Students will no longer see these times.`)) return;
    setMessage(null);
    await submit(async () => {
      await deleteAvailability(b.id);
      if (editing?.id === b.id) setEditing(null);
      blocks.reload();
    });
  }

  async function handleCopy() {
    setMessage(null);
    await submit(async () => {
      const r = await copyPreviousWeek(weekStart);
      setMessage(
        r.created === 0
          ? "Nothing copied: those days have passed or already have hours."
          : `Copied ${r.created} ${r.created === 1 ? "block" : "blocks"} from last week.`
      );
      blocks.reload();
    });
  }

  const weekBlocks = blocks.data ?? [];

  return (
    <>
      <PageHeader
        title="Availability"
        subtitle="Publish the hours you are in the clinic. Students only see times on days you publish."
      >
        <div className="day-nav">
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => changeWeek(-7)}>
            ← Previous week
          </button>
          <span className="week-label">
            {formatDay(dates[0])} – {formatDay(dates[6])}
          </span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => changeWeek(7)}>
            Next week →
          </button>
        </div>
      </PageHeader>

      {message && (
        <div className="ac-alert ac-alert-ok" role="status">
          {message}
        </div>
      )}
      <ErrorAlert errors={[...clinic.error, ...errors]} />

      <form className="panel" onSubmit={handleSubmit}>
        <h2 className="panel-title">
          {editing ? `Edit ${weekdayName(editing.date)}, ${formatDay(editing.date)}` : "Publish hours for this week"}
        </h2>

        {!editing && (
          <div className="day-checks">
            {dates.map((d) => (
              <label key={d} className={`day-check${d < today ? " is-past" : ""}`}>
                <input
                  type="checkbox"
                  checked={tickedDates.includes(d)}
                  disabled={d < today}
                  onChange={() => toggle(d)}
                />
                <span>{formatDay(d)}</span>
              </label>
            ))}
          </div>
        )}

        <div className="form-grid">
          <div className="field">
            <label htmlFor="av-start">From</label>
            <input id="av-start" type="time" value={start} onChange={(e) => setStart(e.target.value)} required />
          </div>
          <div className="field">
            <label htmlFor="av-end">To</label>
            <input id="av-end" type="time" value={end} onChange={(e) => setEnd(e.target.value)} required />
          </div>
          <div className="field">
            <label htmlFor="av-slot">Each appointment</label>
            <select id="av-slot" value={slot} onChange={(e) => setSlot(e.target.value)}>
              {SLOT_OPTIONS.map((m) => (
                <option key={m} value={m}>
                  {m} min
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-actions">
          {editing ? (
            <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>
              Cancel edit
            </button>
          ) : (
            <button type="button" className="btn btn-secondary" disabled={loading} onClick={handleCopy}>
              Copy last week
            </button>
          )}
          <button type="submit" className="btn" disabled={loading || (!editing && tickedDates.length === 0)}>
            {editing ? "Save changes" : `Publish ${tickedDates.length} ${tickedDates.length === 1 ? "day" : "days"}`}
          </button>
        </div>
      </form>

      <section className="panel">
        <h2 className="panel-title">This week</h2>
        <ErrorAlert errors={blocks.error} />
        {dates.map((d) => {
          const dayBlocks = weekBlocks.filter((b) => b.date === d);
          const past = d < today;
          return (
            <div className={`week-row${past ? " is-past" : ""}`} key={d}>
              <div className="week-day">
                {weekdayName(d)}
                <div className="muted week-date">{formatDay(d)}</div>
              </div>
              <div className="week-blocks">
                {dayBlocks.length === 0 && <span className="muted">{past ? "—" : "Not published"}</span>}
                {dayBlocks.map((b) => (
                  <span className="block-chip" key={b.id}>
                    {b.startTime}–{b.endTime} · {b.slotMinutes} min
                    {b.bookedCount > 0 && <span className="chip-count">{b.bookedCount} booked</span>}
                    {!past && (
                      <>
                        <button type="button" className="chip-btn" onClick={() => startEdit(b)}>
                          Edit
                        </button>
                        <button
                          type="button"
                          className="chip-btn chip-btn-danger"
                          disabled={b.bookedCount > 0}
                          title={b.bookedCount > 0 ? "Students are booked in these hours" : undefined}
                          onClick={() => handleDelete(b)}
                        >
                          Remove
                        </button>
                      </>
                    )}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </section>
    </>
  );
}
