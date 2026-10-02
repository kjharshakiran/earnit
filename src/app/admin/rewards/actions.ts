"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/session";
import { createReward, deleteReward, setRewardActive, updateReward } from "@/lib/points";

export async function createRewardAction(formData: FormData) {
  await requireRole("parent");
  const title = String(formData.get("title") ?? "").trim();
  const pointsCost = Number(formData.get("pointsCost"));
  if (!title || !Number.isFinite(pointsCost) || pointsCost <= 0) return;

  await createReward(title, pointsCost);
  revalidatePath("/admin/rewards");
  revalidatePath("/kid/rewards");
}

export async function updateRewardAction(formData: FormData) {
  await requireRole("parent");
  const rewardId = String(formData.get("rewardId"));
  const title = String(formData.get("title") ?? "").trim();
  const pointsCost = Number(formData.get("pointsCost"));
  if (!rewardId || !title || !Number.isFinite(pointsCost) || pointsCost <= 0) return;

  await updateReward(rewardId, title, pointsCost);
  revalidatePath("/admin/rewards");
  revalidatePath("/kid/rewards");
}

export async function setRewardActiveAction(formData: FormData) {
  await requireRole("parent");
  const rewardId = String(formData.get("rewardId"));
  const active = formData.get("active") === "true";
  await setRewardActive(rewardId, active);
  revalidatePath("/admin/rewards");
  revalidatePath("/kid/rewards");
}

export async function deleteRewardAction(formData: FormData) {
  await requireRole("parent");
  const rewardId = String(formData.get("rewardId"));
  await deleteReward(rewardId);
  revalidatePath("/admin/rewards");
  revalidatePath("/kid/rewards");
}
