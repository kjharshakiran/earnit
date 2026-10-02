import { format } from "date-fns";

export const DATE_FORMAT = "yyyy-MM-dd";

export function todayStr(): string {
  return format(new Date(), DATE_FORMAT);
}

export function dayOfWeek(dateStr: string): number {
  // Parse as local time (not UTC) so the weekday matches the calendar day shown to the user.
  return new Date(`${dateStr}T00:00:00`).getDay();
}

export function formatDateStr(dateStr: string): string {
  return new Date(`${dateStr}T00:00:00`).toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}
