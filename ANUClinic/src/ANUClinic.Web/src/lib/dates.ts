// The API sends clinic wall-clock times without an offset ("2026-12-10T09:00:00"); `new Date()` reads those as local time.
// Dates alone are "yyyy-mm-dd" strings. The clinic week starts on Saturday.

const pad = (n: number) => String(n).padStart(2, "0");

/** yyyy-mm-dd in local time (what <input type="date"> and the API's DateOnly use). */
export function toISODate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** "yyyy-mm-dd" as a local Date at midnight. */
export const fromISODate = (isoDate: string) => new Date(`${isoDate}T00:00:00`);

export const todayISO = () => toISODate(new Date());

export function addDays(isoDate: string, days: number): string {
  const d = fromISODate(isoDate);
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

const SATURDAY = 6;

/** The Saturday on or before `isoDate`. */
export function weekStartOf(isoDate: string): string {
  const back = (fromISODate(isoDate).getDay() - SATURDAY + 7) % 7;
  return addDays(isoDate, -back);
}

/** The seven dates of the week that starts on `weekStart`. */
export const weekDates = (weekStart: string) => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

export const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString([], { weekday: "short", day: "numeric", month: "short", year: "numeric" });

export const isFuture = (iso: string) => new Date(iso).getTime() > Date.now();

/** "Sat 12 Dec" for a "yyyy-mm-dd" date. */
export const formatDay = (isoDate: string) =>
  fromISODate(isoDate).toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" });

/** "Saturday" for a "yyyy-mm-dd" date. */
export const weekdayName = (isoDate: string) => fromISODate(isoDate).toLocaleDateString([], { weekday: "long" });

/** "HH:mm" plus minutes, as "HH:mm". */
export function addMinutesToTime(iso: string, minutes: number): string {
  const d = new Date(new Date(iso).getTime() + minutes * 60_000);
  return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}
