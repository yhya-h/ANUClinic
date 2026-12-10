import { useState, type SubmitEvent } from "react";
import ErrorAlert from "@/components/ErrorAlert";
import PageHeader from "@/components/PageHeader";
import { useFetch } from "@/hooks/useFetch";
import { useSubmit } from "@/hooks/useSubmit";
import { DAY_NAMES } from "@/lib/dates";
import { addWorkingHours, deleteWorkingHours, listWorkingHours, updateWorkingHours } from "../api";
import type { WorkingHours } from "../types";

const SLOT_OPTIONS = [10, 15, 20, 30, 45, 60];

export default function ManageSchedule() {
  const hours = useFetch(listWorkingHours, "hours");
  const { errors, loading, submit } = useSubmit();

  const [editingId, setEditingId] = useState<number | null>(null);
  const [day, setDay] = useState("0");
  const [start, setStart] = useState("09:00");
  const [end, setEnd] = useState("13:00");
  const [slot, setSlot] = useState("20");

  function startEdit(h: WorkingHours) {
    setEditingId(h.id);
    setDay(String(h.dayOfWeek));
    setStart(h.startTime);
    setEnd(h.endTime);
    setSlot(String(h.slotMinutes));
  }

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    const body = { dayOfWeek: Number(day), startTime: start, endTime: end, slotMinutes: Number(slot) };
    await submit(async () => {
      if (editingId === null) await addWorkingHours(body);
      else await updateWorkingHours(editingId, body);
      setEditingId(null);
      hours.reload();
    });
  }

  async function handleDelete(h: WorkingHours) {
    if (!confirm("Delete this block? Existing appointments are kept.")) return;
    await submit(async () => {
      await deleteWorkingHours(h.id);
      if (editingId === h.id) setEditingId(null);
      hours.reload();
    });
  }

  return (
    <>
      <PageHeader
        title="Working hours"
        subtitle="Patients can book any free slot inside these blocks. Each block repeats every week."
      />

      <form className="panel" onSubmit={handleSubmit}>
        <h2 className="panel-title">{editingId === null ? "Add a block" : "Edit block"}</h2>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="wh-day">Day</label>
            <select id="wh-day" value={day} onChange={(e) => setDay(e.target.value)}>
              {DAY_NAMES.map((n, i) => (
                <option key={n} value={i}>
                  {n}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="wh-start">From</label>
            <input id="wh-start" type="time" value={start} onChange={(e) => setStart(e.target.value)} required />
          </div>
          <div className="field">
            <label htmlFor="wh-end">To</label>
            <input id="wh-end" type="time" value={end} onChange={(e) => setEnd(e.target.value)} required />
          </div>
          <div className="field">
            <label htmlFor="wh-slot">Slot length</label>
            <select id="wh-slot" value={slot} onChange={(e) => setSlot(e.target.value)}>
              {SLOT_OPTIONS.map((m) => (
                <option key={m} value={m}>
                  {m} min
                </option>
              ))}
            </select>
          </div>
        </div>
        <ErrorAlert errors={errors} />
        <div className="form-actions">
          {editingId !== null && (
            <button type="button" className="btn btn-secondary" onClick={() => setEditingId(null)}>
              Cancel edit
            </button>
          )}
          <button type="submit" className="btn" disabled={loading}>
            {editingId === null ? "Add block" : "Save changes"}
          </button>
        </div>
      </form>

      <section className="panel">
        <h2 className="panel-title">Your week</h2>
        <ErrorAlert errors={hours.error} />
        {DAY_NAMES.map((name, i) => {
          const blocks = hours.data?.filter((h) => h.dayOfWeek === i) ?? [];
          return (
            <div className="week-row" key={name}>
              <div className="week-day">{name}</div>
              <div className="week-blocks">
                {blocks.length === 0 && <span className="muted">Off</span>}
                {blocks.map((h) => (
                  <span className="block-chip" key={h.id}>
                    {h.startTime}–{h.endTime} · {h.slotMinutes} min
                    <button type="button" className="chip-btn" onClick={() => startEdit(h)}>
                      Edit
                    </button>
                    <button type="button" className="chip-btn chip-btn-danger" onClick={() => handleDelete(h)}>
                      Delete
                    </button>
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
