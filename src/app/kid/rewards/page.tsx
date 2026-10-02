import { getActiveRewards, getPointsBalance } from "@/lib/points";
import { getGoalRewardId } from "@/lib/goal";
import { RedeemButton } from "./RedeemButton";
import { setGoalAction } from "./actions";

export default async function KidRewardsPage() {
  const [rewards, balance, goalRewardId] = await Promise.all([
    getActiveRewards(),
    getPointsBalance(),
    getGoalRewardId(),
  ]);

  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <div className="mb-3 flex items-center justify-between">
        <h1 className="font-semibold text-slate-900">Rewards</h1>
        <span className="text-sm text-slate-500">🪙 {balance} points available</span>
      </div>
      {rewards.length === 0 ? (
        <p className="text-sm text-slate-500">No rewards set up yet — ask a parent to add some.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {rewards.map((r) => {
            const isGoal = r.id === goalRewardId;
            return (
              <li
                key={r.id}
                className={`flex items-center justify-between rounded-lg border px-4 py-3 ${
                  isGoal ? "border-amber-300 bg-amber-50" : "border-slate-100"
                }`}
              >
                <div>
                  <div className="flex items-center gap-1.5 font-medium text-slate-900">
                    {isGoal && <span>🎯</span>}
                    {r.title}
                  </div>
                  <div className="text-xs text-slate-400">{r.pointsCost} pts</div>
                </div>
                <div className="flex items-center gap-2">
                  {!isGoal && (
                    <form action={setGoalAction}>
                      <input type="hidden" name="rewardId" value={r.id} />
                      <button
                        type="submit"
                        className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100"
                      >
                        Set as goal
                      </button>
                    </form>
                  )}
                  <RedeemButton rewardId={r.id} canAfford={balance >= r.pointsCost} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
