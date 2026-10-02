import "server-only";
import { db } from "./firebase-admin";
import type { CompletionDoc, RedemptionDoc, Reward, RewardDoc } from "./types";

export async function getPointsBalance(): Promise<number> {
  const [completionsSnap, redemptionsSnap] = await Promise.all([
    db.collection("completions").get(),
    db.collection("redemptions").get(),
  ]);
  const earned = completionsSnap.docs.reduce(
    (sum, d) => sum + (d.data() as CompletionDoc).points,
    0,
  );
  const spent = redemptionsSnap.docs.reduce(
    (sum, d) => sum + (d.data() as RedemptionDoc).pointsCost,
    0,
  );
  return earned - spent;
}

export async function getActiveRewards(): Promise<Reward[]> {
  const snap = await db.collection("rewards").where("active", "==", true).get();
  return snap.docs
    .map((d) => ({ id: d.id, ...(d.data() as RewardDoc) }))
    .sort((a, b) => a.pointsCost - b.pointsCost);
}

export async function getAllRewards(): Promise<Reward[]> {
  const snap = await db.collection("rewards").orderBy("createdAt", "desc").get();
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as RewardDoc) }));
}

export async function createReward(title: string, pointsCost: number) {
  const doc: RewardDoc = { title, pointsCost, active: true, createdAt: new Date().toISOString() };
  await db.collection("rewards").add(doc);
}

export async function updateReward(rewardId: string, title: string, pointsCost: number) {
  await db.collection("rewards").doc(rewardId).update({ title, pointsCost });
}

export async function setRewardActive(rewardId: string, active: boolean) {
  await db.collection("rewards").doc(rewardId).update({ active });
}

export async function deleteReward(rewardId: string) {
  await db.collection("rewards").doc(rewardId).delete();
}

export class InsufficientPointsError extends Error {
  constructor() {
    super("Not enough points for this reward.");
  }
}

export async function redeemReward(rewardId: string) {
  await db.runTransaction(async (tx) => {
    const rewardRef = db.collection("rewards").doc(rewardId);
    const rewardDoc = await tx.get(rewardRef);
    if (!rewardDoc.exists) throw new Error("Reward not found");
    const reward = rewardDoc.data() as RewardDoc;

    const completionsSnap = await tx.get(db.collection("completions"));
    const redemptionsSnap = await tx.get(db.collection("redemptions"));
    const earned = completionsSnap.docs.reduce(
      (sum, d) => sum + (d.data() as CompletionDoc).points,
      0,
    );
    const spent = redemptionsSnap.docs.reduce(
      (sum, d) => sum + (d.data() as RedemptionDoc).pointsCost,
      0,
    );
    const balance = earned - spent;

    if (balance < reward.pointsCost) throw new InsufficientPointsError();

    const redemptionRef = db.collection("redemptions").doc();
    const redemption: RedemptionDoc = {
      rewardId,
      title: reward.title,
      pointsCost: reward.pointsCost,
      redeemedAt: new Date().toISOString(),
    };
    tx.set(redemptionRef, redemption);
  });
}

export async function getRedemptions() {
  const snap = await db.collection("redemptions").orderBy("redeemedAt", "desc").get();
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as RedemptionDoc) }));
}

export async function deleteRedemption(redemptionId: string) {
  await db.collection("redemptions").doc(redemptionId).delete();
}
