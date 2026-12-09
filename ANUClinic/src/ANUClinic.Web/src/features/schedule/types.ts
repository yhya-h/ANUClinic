// Mirrors src/ANUClinic.Api/Features/Schedule/ScheduleDtos.cs
export type WorkingHours = {
  id: number;
  dayOfWeek: number; // 0 = Sunday ... 6 = Saturday (System.DayOfWeek)
  startTime: string; // "HH:mm"
  endTime: string;
  slotMinutes: number;
};

export type WorkingHoursInput = Omit<WorkingHours, "id">;
