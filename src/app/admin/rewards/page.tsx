import { getAllRewards } from "@/lib/points";
import { createRewardAction } from "./actions";
import { RewardRow } from "./RewardRow";

export default async function RewardsPage() {
  const rewards = await getAllRewards();

  return (
    <div className="flex flex-col gap-6">
      <form
        action={createRewardAction}
        className="flex flex-col gap-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"
      >
        <h2 className="font-semibold text-slate-900">Add a reward</h2>
        <div className="flex gap-3">
          <div className="flex-1">
            <label className="mb-1 block text-xs font-medium text-slate-500">Title</label>
            <input
              name="title"
              required
              placeholder="30 min screen time"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
            />
          </div>
          <div className="w-28">
            <label className="mb-1 block text-xs font-medium text-slate-500">Points cost</label>
            <input
              name="pointsCost"
              type="number"
              min={1}
              defaultValue={20}
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
            />
          </div>
        </div>
        <button
          type="submit"
          className="self-start rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          Add reward
        </button>
      </form>

      <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 className="mb-3 font-semibold text-slate-900">Reward catalog</h2>
        {rewards.length === 0 ? (
          <p className="text-sm text-slate-500">No rewards yet.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {rewards.map((r) => (
              <RewardRow key={r.id} reward={r} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
