// Mirrors src/ANUClinic.Api/Features/Schedule/ScheduleDtos.cs
export type AvailabilityBlock = {
  id: number;
  date: string; // "yyyy-mm-dd"
  startTime: string; // "HH:mm"
  endTime: string;
  slotMinutes: number;
  /** Students booked inside these hours. A block with bookings can't be deleted or shrunk past them. */
  bookedCount: number;
};

export type AvailabilityHours = Pick<AvailabilityBlock, "startTime" | "endTime" | "slotMinutes">;

export type PublishRequest = AvailabilityHours & { dates: string[] };

export type CopyWeekResult = { created: number; skipped: number };
