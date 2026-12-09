import { api } from "@/lib/api";
import type { Appointment } from "@/features/appointments/types";
import type { WorkingHours, WorkingHoursInput } from "./types";

export const listWorkingHours = () => api<WorkingHours[]>("/schedule/working-hours");

export const addWorkingHours = (body: WorkingHoursInput) =>
  api<WorkingHours>("/schedule/working-hours", { method: "POST", body });

export const updateWorkingHours = (id: number, body: WorkingHoursInput) =>
  api<WorkingHours>(`/schedule/working-hours/${id}`, { method: "PUT", body });

export const deleteWorkingHours = (id: number) => api(`/schedule/working-hours/${id}`, { method: "DELETE" });

export const appointmentsOn = (date: string) =>
  api<Appointment[]>(`/schedule/appointments?date=${encodeURIComponent(date)}`);
