"use client";

import { useActionState } from "react";
import { redeemRewardAction, type RedeemState } from "./actions";

const initialState: RedeemState = {};

export function RedeemButton({
  rewardId,
  canAfford,
}: {
  rewardId: string;
  canAfford: boolean;
}) {
  const [state, formAction, pending] = useActionState(redeemRewardAction, initialState);

  return (
    <div className="flex flex-col items-end gap-1">
      <form action={formAction}>
        <input type="hidden" name="rewardId" value={rewardId} />
        <button
          type="submit"
          disabled={!canAfford || pending}
          className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-600 disabled:opacity-30"
        >
          {pending ? "Redeeming..." : "Redeem"}
        </button>
      </form>
      {state.error && <p className="text-xs text-red-600">{state.error}</p>}
    </div>
  );
}
