import { api } from "@/lib/api";
import type { Appointment, BookAppointmentRequest, DoctorSummary, Slot } from "./types";

export const listDoctors = () => api<DoctorSummary[]>("/doctors");

export const listSlots = (doctorId: string, date: string) =>
  api<Slot[]>(`/doctors/${doctorId}/slots?date=${encodeURIComponent(date)}`);

export const myAppointments = () => api<Appointment[]>("/appointments/mine");

export const bookAppointment = (body: BookAppointmentRequest) =>
  api<Appointment>("/appointments", { method: "POST", body });

export const cancelAppointment = (id: number) => api(`/appointments/${id}/cancel`, { method: "POST" });

export const rescheduleAppointment = (id: number, newStart: string) =>
  api<Appointment>(`/appointments/${id}/reschedule`, { method: "POST", body: { newStart } });
