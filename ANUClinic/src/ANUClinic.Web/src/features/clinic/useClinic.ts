import { useEffect, useState } from "react";
import { useFetch } from "@/hooks/useFetch";
import { getClinicInfo } from "./api";
import type { ClinicInfo } from "./types";

const minutesOf = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/** Same rule as ClinicClock.IsInWindow on the server: a close time at or before the open time wraps past midnight. */
export function isInWindow(at: Date, opensAt: string, closesAt: string): boolean {
  const t = at.getHours() * 60 + at.getMinutes();
  const opens = minutesOf(opensAt);
  const closes = minutesOf(closesAt);
  return opens < closes ? t >= opens && t < closes : t >= opens || t < closes;
}

/**
 * The clinic's clock and rules. `now()` is clinic time even if this browser is in another time zone,
 * and the hook re-renders every 15 seconds so time-based buttons (booking window, no-show) switch on by themselves.
 */
export function useClinic() {
  const info = useFetch(
    () =>
      getClinicInfo().then((i) => ({ ...i, offset: new Date(i.now).getTime() - Date.now() })),
    "clinic"
  );
  const [browserNow, setBrowserNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setBrowserNow(Date.now()), 15_000);
    return () => clearInterval(timer);
  }, []);

  const data: (ClinicInfo & { offset: number }) | null = info.data;
  /** Clinic time, refreshed every 15 seconds. */
  const now = () => new Date(browserNow + (data?.offset ?? 0));

  return {
    info: data,
    error: info.error,
    now,
    isBookingOpen: data ? isInWindow(now(), data.bookingOpensAt, data.bookingClosesAt) : false,
  };
}
