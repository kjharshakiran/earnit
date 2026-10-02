"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/session";
import { getParents } from "@/lib/auth";
import { setCustodySchedule } from "@/lib/custody";

export async function setCustodyScheduleAction(formData: FormData) {
  await requireRole("parent");

  const anchorParentId = String(formData.get("anchorParentId") ?? "");
  const anchorDate = String(formData.get("anchorDate") ?? "");
  const periodDays = Number(formData.get("periodDays"));

  if (!anchorParentId || !anchorDate || !Number.isFinite(periodDays) || periodDays <= 0) return;

  const parents = await getParents();
  const otherParent = parents.find((p) => p.id !== anchorParentId);
  if (!otherParent) return;

  await setCustodySchedule({
    anchorDate,
    periodDays,
    anchorParentId,
    otherParentId: otherParent.id,
  });

  revalidatePath("/admin/custody");
  revalidatePath("/admin");
  revalidatePath("/admin/tasks");
  revalidatePath("/kid");
}
