import { Link } from "react-router-dom";
import type { Appointment } from "@/features/appointments/types";

/**
 * "Visit record" button for an appointment row (doctors and admins). Hidden for cancelled and no-show visits.
 * Opens /visits/:id. Admins can edit there at any time; doctors only during the slot, otherwise it's read-only
 * and the page says why (the API decides).
 */
export default function VisitRecordButton({ appointment }: { appointment: Appointment }) {
  if (appointment.status === "Cancelled" || appointment.status === "NoShow") return null;

  return (
    <Link to={`/visits/${appointment.id}`} className="btn btn-secondary btn-sm">
      Visit record
    </Link>
  );
}
