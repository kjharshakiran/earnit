import "server-only";
import { db } from "./firebase-admin";

export interface CustodySchedule {
  anchorDate: string; // YYYY-MM-DD — first day of anchorParentId's block
  periodDays: number; // length of each parent's block, e.g. 14
  anchorParentId: string;
  otherParentId: string;
}

const CUSTODY_DOC = db.collection("settings").doc("custody");

export async function getCustodySchedule(): Promise<CustodySchedule | null> {
  const doc = await CUSTODY_DOC.get();
  return doc.exists ? (doc.data() as CustodySchedule) : null;
}

export async function setCustodySchedule(schedule: CustodySchedule) {
  await CUSTODY_DOC.set(schedule);
}

/** Which parent has the kid on `dateStr`, or null if no schedule is configured yet. */
export function custodyParentIdForDate(
  schedule: CustodySchedule | null,
  dateStr: string,
): string | null {
  if (!schedule) return null;

  const anchor = new Date(`${schedule.anchorDate}T00:00:00`);
  const target = new Date(`${dateStr}T00:00:00`);
  const diffDays = Math.round((target.getTime() - anchor.getTime()) / 86_400_000);
  const blockIndex = Math.floor(diffDays / schedule.periodDays);
  const isAnchorBlock = ((blockIndex % 2) + 2) % 2 === 0;

  return isAnchorBlock ? schedule.anchorParentId : schedule.otherParentId;
}
