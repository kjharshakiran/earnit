import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import { db } from "./firebase-admin";
import { dayOfWeek } from "./dates";
import { custodyParentIdForDate, getCustodySchedule } from "./custody";
import type { CompletionDoc, DayTask, Task, TaskDoc } from "./types";

export async function getActiveTasks(): Promise<Task[]> {
  const snap = await db.collection("tasks").where("active", "==", true).get();
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as TaskDoc) }));
}

export async function getAllTasks(): Promise<Task[]> {
  const snap = await db.collection("tasks").orderBy("createdAt", "desc").get();
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as TaskDoc) }));
}

/**
 * Tasks scheduled to appear on `dateStr` (recurring templates matching the weekday,
 * plus one-offs dated that day), filtered to whichever parent has custody that day.
 * `custodyParentId` is the resolved custody parent for `dateStr` (or null if no
 * custody schedule is configured) — pass null to skip custody filtering entirely,
 * which keeps custody-restricted tasks visible rather than silently hiding them.
 */
export function tasksScheduledFor(
  tasks: Task[],
  dateStr: string,
  custodyParentId: string | null,
): Task[] {
  const dow = dayOfWeek(dateStr);
  return tasks.filter((t) => {
    const matchesDay =
      t.type === "recurring" ? (t.daysOfWeek?.includes(dow) ?? false) : t.date === dateStr;
    if (!matchesDay) return false;
    if (!t.custodyParentId || custodyParentId === null) return true;
    return t.custodyParentId === custodyParentId;
  });
}

export async function getCompletionsForDate(dateStr: string) {
  const snap = await db.collection("completions").where("date", "==", dateStr).get();
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as CompletionDoc) }));
}

export async function getDayTasks(dateStr: string): Promise<DayTask[]> {
  const [tasks, completions, schedule] = await Promise.all([
    getActiveTasks(),
    getCompletionsForDate(dateStr),
    getCustodySchedule(),
  ]);
  const scheduled = tasksScheduledFor(tasks, dateStr, custodyParentIdForDate(schedule, dateStr));
  const completionByTaskId = new Map(completions.map((c) => [c.taskId, c]));

  return scheduled
    .map((t) => {
      const completion = completionByTaskId.get(t.id);
      return {
        id: t.id,
        title: t.title,
        points: t.points,
        type: t.type,
        createdByRole: t.createdByRole,
        completed: Boolean(completion),
        completionId: completion?.id,
        completedAt: completion?.completedAt,
      };
    })
    .sort((a, b) => a.title.localeCompare(b.title));
}

export async function completeTask(taskId: string, dateStr: string) {
  const existing = await db
    .collection("completions")
    .where("taskId", "==", taskId)
    .where("date", "==", dateStr)
    .limit(1)
    .get();
  if (!existing.empty) return; // already completed, no-op

  const taskDoc = await db.collection("tasks").doc(taskId).get();
  if (!taskDoc.exists) throw new Error("Task not found");
  const task = taskDoc.data() as TaskDoc;

  const completion: CompletionDoc = {
    taskId,
    date: dateStr,
    points: task.points,
    title: task.title,
    completedAt: new Date().toISOString(),
  };
  await db.collection("completions").add(completion);
}

export async function uncompleteTask(completionId: string) {
  await db.collection("completions").doc(completionId).delete();
}

export async function createTask(input: {
  title: string;
  points: number;
  createdBy: string;
  createdByRole: "parent" | "kid";
  type: "recurring" | "oneoff";
  daysOfWeek?: number[];
  date?: string;
  custodyParentId?: string;
}) {
  const doc: TaskDoc = {
    title: input.title,
    points: input.points,
    createdBy: input.createdBy,
    createdByRole: input.createdByRole,
    type: input.type,
    active: true,
    createdAt: new Date().toISOString(),
    ...(input.type === "recurring"
      ? { daysOfWeek: input.daysOfWeek ?? [] }
      : { date: input.date }),
    ...(input.custodyParentId ? { custodyParentId: input.custodyParentId } : {}),
  };
  await db.collection("tasks").add(doc);
}

export async function updateTask(
  taskId: string,
  input: {
    title: string;
    points: number;
    type: "recurring" | "oneoff";
    daysOfWeek?: number[];
    date?: string;
    custodyParentId?: string;
  },
) {
  const update: Record<string, unknown> = {
    title: input.title,
    points: input.points,
    type: input.type,
  };

  if (input.type === "recurring") {
    update.daysOfWeek = input.daysOfWeek ?? [];
    update.date = FieldValue.delete();
  } else {
    update.date = input.date;
    update.daysOfWeek = FieldValue.delete();
  }

  update.custodyParentId = input.custodyParentId ? input.custodyParentId : FieldValue.delete();

  await db.collection("tasks").doc(taskId).update(update);
}

export async function setTaskActive(taskId: string, active: boolean) {
  await db.collection("tasks").doc(taskId).update({ active });
}

export async function deleteTask(taskId: string) {
  await db.collection("tasks").doc(taskId).delete();
}
