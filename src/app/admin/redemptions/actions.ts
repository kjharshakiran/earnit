"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/session";
import { deleteRedemption } from "@/lib/points";

export async function deleteRedemptionAction(formData: FormData) {
  await requireRole("parent");
  const redemptionId = String(formData.get("redemptionId"));
  await deleteRedemption(redemptionId);
  revalidatePath("/admin/redemptions");
  revalidatePath("/admin");
  revalidatePath("/kid");
}
