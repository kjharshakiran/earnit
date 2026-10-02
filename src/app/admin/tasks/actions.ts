"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/session";
import { createTask, deleteTask, setTaskActive, updateTask } from "@/lib/tasks";

function parseTaskFields(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const points = Number(formData.get("points"));
  const type = String(formData.get("type") ?? "recurring") as "recurring" | "oneoff";
  const custodyParentId = String(formData.get("custodyParentId") ?? "") || undefined;

  if (!title || !Number.isFinite(points) || points <= 0) return null;

  if (type === "recurring") {
    const daysOfWeek = formData
      .getAll("daysOfWeek")
      .map((d) => Number(d))
      .filter((d) => Number.isInteger(d) && d >= 0 && d <= 6);
    if (daysOfWeek.length === 0) return null;
    return { title, points, type, daysOfWeek, custodyParentId } as const;
  }

  const date = String(formData.get("date") ?? "");
  if (!date) return null;
  return { title, points, type, date, custodyParentId } as const;
}

export async function createTaskAction(formData: FormData) {
  const session = await requireRole("parent");
  const fields = parseTaskFields(formData);
  if (!fields) return;

  await createTask({
    ...fields,
    createdBy: session.userId,
    createdByRole: "parent",
  });

  revalidatePath("/admin/tasks");
  revalidatePath("/admin");
}

export async function updateTaskAction(formData: FormData) {
  await requireRole("parent");
  const taskId = String(formData.get("taskId") ?? "");
  const fields = parseTaskFields(formData);
  if (!taskId || !fields) return;

  await updateTask(taskId, fields);

  revalidatePath("/admin/tasks");
  revalidatePath("/admin");
}

export async function setTaskActiveAction(formData: FormData) {
  await requireRole("parent");
  const taskId = String(formData.get("taskId"));
  const active = formData.get("active") === "true";
  await setTaskActive(taskId, active);
  revalidatePath("/admin/tasks");
  revalidatePath("/admin");
}

export async function deleteTaskAction(formData: FormData) {
  await requireRole("parent");
  const taskId = String(formData.get("taskId"));
  await deleteTask(taskId);
  revalidatePath("/admin/tasks");
  revalidatePath("/admin");
}
