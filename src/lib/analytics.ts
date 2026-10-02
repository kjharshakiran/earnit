import "server-only";
import { db } from "./firebase-admin";
import { getActiveTasks, tasksScheduledFor } from "./tasks";
import { custodyParentIdForDate, getCustodySchedule } from "./custody";
import { todayStr } from "./dates";
import type { CompletionDoc, RedemptionDoc } from "./types";

export interface DailyPoint {
  date: string;
  scheduled: number;
  completed: number;
  pointsEarned: number;
}

/** Daily scheduled/completed/points for the last `days` days, oldest first. */
export async function getDailyStats(days: number): Promise<DailyPoint[]> {
  const end = todayStr();
  const start = shiftDate(end, -(days - 1));

  const [tasks, schedule, completionsSnap] = await Promise.all([
    getActiveTasks(),
    getCustodySchedule(),
    db.collection("completions").where("date", ">=", start).where("date", "<=", end).get(),
  ]);

  const byDate = new Map<string, { completed: number; points: number }>();
  for (const doc of completionsSnap.docs) {
    const c = doc.data() as CompletionDoc;
    const entry = byDate.get(c.date) ?? { completed: 0, points: 0 };
    entry.completed += 1;
    entry.points += c.points;
    byDate.set(c.date, entry);
  }

  const result: DailyPoint[] = [];
  let cursor = start;
  while (cursor <= end) {
    const scheduled = tasksScheduledFor(tasks, cursor, custodyParentIdForDate(schedule, cursor)).length;
    const entry = byDate.get(cursor) ?? { completed: 0, points: 0 };
    result.push({ date: cursor, scheduled, completed: entry.completed, pointsEarned: entry.points });
    cursor = shiftDate(cursor, 1);
  }
  return result;
}

export interface PointsSummary {
  totalEarned: number;
  totalRedeemed: number;
  balance: number;
  currentStreak: number;
}

export async function getPointsSummary(): Promise<PointsSummary> {
  const [completionsSnap, redemptionsSnap] = await Promise.all([
    db.collection("completions").get(),
    db.collection("redemptions").get(),
  ]);
  const completions = completionsSnap.docs.map((d) => d.data() as CompletionDoc);
  const redemptions = redemptionsSnap.docs.map((d) => d.data() as RedemptionDoc);

  const totalEarned = completions.reduce((s, c) => s + c.points, 0);
  const totalRedeemed = redemptions.reduce((s, r) => s + r.pointsCost, 0);

  const datesWithCompletion = new Set(completions.map((c) => c.date));
  let currentStreak = 0;
  let cursor = todayStr();
  while (datesWithCompletion.has(cursor)) {
    currentStreak += 1;
    cursor = shiftDate(cursor, -1);
  }

  return { totalEarned, totalRedeemed, balance: totalEarned - totalRedeemed, currentStreak };
}

function shiftDate(dateStr: string, deltaDays: number): string {
  const d = new Date(`${dateStr}T00:00:00`);
  d.setDate(d.getDate() + deltaDays);
  return d.toISOString().slice(0, 10);
}
