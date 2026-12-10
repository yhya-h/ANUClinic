import type { AppointmentStatus } from "@/features/appointments/types";

export default function StatusBadge({ status }: { status: AppointmentStatus }) {
  return <span className={`badge badge-${status.toLowerCase()}`}>{status}</span>;
}
