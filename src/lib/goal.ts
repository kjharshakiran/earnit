import "server-only";
import { db } from "./firebase-admin";

const GOAL_DOC = db.collection("settings").doc("kidGoal");

export async function getGoalRewardId(): Promise<string | null> {
  const doc = await GOAL_DOC.get();
  if (!doc.exists) return null;
  return (doc.data()?.rewardId as string) ?? null;
}

export async function setGoalRewardId(rewardId: string) {
  await GOAL_DOC.set({ rewardId });
}
