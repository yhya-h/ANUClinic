// Mirrors src/ANUClinic.Api/Features/Dashboard/DashboardController.cs
import type { Appointment } from "@/features/appointments/types";

export type DayCounts = {
  /** Not cancelled. */
  total: number;
  /** Booked and not over yet. */
  waiting: number;
  completed: number;
  noShows: number;
  cancelled: number;
  /** Slot is over but still "Booked": no record and no no-show. */
  needsAction: number;
};

export type DoctorDay = { doctorId: string; doctorName: string; counts: DayCounts; next: Appointment | null };

export type Dashboard = {
  date: string;
  now: string;
  noShowAfterMinutes: number;
  today: DayCounts;
  next: Appointment | null;
  appointments: Appointment[];
  noShowsThisWeek: number;
  /** Admin only. */
  doctors: DoctorDay[];
};
