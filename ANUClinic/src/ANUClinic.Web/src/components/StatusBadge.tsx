import type { AppointmentStatus } from "@/features/appointments/types";

const LABELS: Record<AppointmentStatus, string> = {
  Booked: "Booked",
  Cancelled: "Cancelled",
  Completed: "Completed",
  NoShow: "No-show",
};

export default function StatusBadge({ status }: { status: AppointmentStatus }) {
  return <span className={`badge badge-${status.toLowerCase()}`}>{LABELS[status]}</span>;
}
