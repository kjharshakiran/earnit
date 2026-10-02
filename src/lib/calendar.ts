import "server-only";
import { db } from "./firebase-admin";
import { getActiveTasks, tasksScheduledFor } from "./tasks";
import { custodyParentIdForDate, getCustodySchedule } from "./custody";
import type { CompletionDoc, DaySummary } from "./types";

/** Per-day scheduled vs. completed counts for every day in [startDate, endDate] (inclusive, YYYY-MM-DD). */
export async function getMonthSummary(
  startDate: string,
  endDate: string,
): Promise<Map<string, DaySummary>> {
  const [tasks, schedule, completionsSnap] = await Promise.all([
    getActiveTasks(),
    getCustodySchedule(),
    db
      .collection("completions")
      .where("date", ">=", startDate)
      .where("date", "<=", endDate)
      .get(),
  ]);

  const completedCountByDate = new Map<string, number>();
  for (const doc of completionsSnap.docs) {
    const data = doc.data() as CompletionDoc;
    completedCountByDate.set(data.date, (completedCountByDate.get(data.date) ?? 0) + 1);
  }

  const summary = new Map<string, DaySummary>();
  let cursor = startDate;
  while (cursor <= endDate) {
    const scheduled = tasksScheduledFor(tasks, cursor, custodyParentIdForDate(schedule, cursor)).length;
    summary.set(cursor, {
      date: cursor,
      scheduled,
      completed: completedCountByDate.get(cursor) ?? 0,
    });
    cursor = nextDay(cursor);
  }
  return summary;
}

function nextDay(dateStr: string): string {
  const d = new Date(`${dateStr}T00:00:00`);
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}
