import { api } from "@/lib/api";
import type { Appointment, BookAppointmentRequest, BookingSlots } from "./types";

export const listSlots = () => api<BookingSlots>("/appointments/slots");

export const myAppointments = () => api<Appointment[]>("/appointments/mine");

export const bookAppointment = (body: BookAppointmentRequest) =>
  api<Appointment>("/appointments", { method: "POST", body });

export const cancelAppointment = (id: number) => api(`/appointments/${id}/cancel`, { method: "POST" });

export const rescheduleAppointment = (id: number, newStart: string) =>
  api<Appointment>(`/appointments/${id}/reschedule`, { method: "POST", body: { newStart } });

/** The student's next booked appointment, if any (they can hold one at a time). */
export const findUpcoming = (all: Appointment[], now: Date) =>
  all.find((a) => a.status === "Booked" && new Date(a.start) > now) ?? null;
