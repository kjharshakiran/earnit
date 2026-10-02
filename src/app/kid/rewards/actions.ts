"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/session";
import { InsufficientPointsError, redeemReward } from "@/lib/points";
import { setGoalRewardId } from "@/lib/goal";

export interface RedeemState {
  error?: string;
}

export async function redeemRewardAction(
  _prevState: RedeemState,
  formData: FormData,
): Promise<RedeemState> {
  await requireRole("kid");
  const rewardId = String(formData.get("rewardId"));

  try {
    await redeemReward(rewardId);
  } catch (err) {
    if (err instanceof InsufficientPointsError) return { error: err.message };
    throw err;
  }

  revalidatePath("/kid");
  revalidatePath("/kid/rewards");
  revalidatePath("/admin");
  revalidatePath("/admin/redemptions");
  return {};
}

export async function setGoalAction(formData: FormData) {
  await requireRole("kid");
  const rewardId = String(formData.get("rewardId") ?? "");
  if (!rewardId) return;

  await setGoalRewardId(rewardId);
  revalidatePath("/kid");
  revalidatePath("/kid/rewards");
}
