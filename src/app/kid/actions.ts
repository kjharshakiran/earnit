"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/session";
import { completeTask, uncompleteTask } from "@/lib/tasks";
import { todayStr } from "@/lib/dates";

export async function completeTaskAction(formData: FormData) {
  await requireRole("kid");
  const taskId = String(formData.get("taskId"));
  await completeTask(taskId, todayStr());
  revalidatePath("/kid");
  revalidatePath("/admin");
}

export async function uncompleteTaskAction(formData: FormData) {
  await requireRole("kid");
  const completionId = String(formData.get("completionId"));
  await uncompleteTask(completionId);
  revalidatePath("/kid");
  revalidatePath("/admin");
}
