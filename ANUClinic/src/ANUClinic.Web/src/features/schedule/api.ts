import { api } from "@/lib/api";
import type { Appointment } from "@/features/appointments/types";
import type { AvailabilityBlock, AvailabilityHours, CopyWeekResult, PublishRequest } from "./types";

export const listAvailability = (from: string, to: string) =>
  api<AvailabilityBlock[]>(`/schedule/availability?from=${from}&to=${to}`);

/** Publish the same hours on several dates at once. */
export const publishAvailability = (body: PublishRequest) =>
  api<AvailabilityBlock[]>("/schedule/availability", { method: "POST", body });

export const updateAvailability = (id: number, body: AvailabilityHours) =>
  api<AvailabilityBlock>(`/schedule/availability/${id}`, { method: "PUT", body });

export const deleteAvailability = (id: number) => api(`/schedule/availability/${id}`, { method: "DELETE" });

/** Copy the previous week's hours into the week starting `weekStart` (a Saturday). */
export const copyPreviousWeek = (weekStart: string) =>
  api<CopyWeekResult>("/schedule/availability/copy-previous-week", { method: "POST", body: { weekStart } });

export const appointmentsOn = (date: string) =>
  api<Appointment[]>(`/schedule/appointments?date=${encodeURIComponent(date)}`);

export const markNoShow = (id: number) =>
  api<Appointment>(`/schedule/appointments/${id}/no-show`, { method: "POST" });
