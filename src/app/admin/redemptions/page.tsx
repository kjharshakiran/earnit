import { getRedemptions } from "@/lib/points";
import { deleteRedemptionAction } from "./actions";

export default async function RedemptionsPage() {
  const redemptions = await getRedemptions();

  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <h2 className="mb-3 font-semibold text-slate-900">Redemption history</h2>
      {redemptions.length === 0 ? (
        <p className="text-sm text-slate-500">Nothing redeemed yet.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {redemptions.map((r) => (
            <li
              key={r.id}
              className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-sm"
            >
              <div>
                <div className="font-medium text-slate-900">{r.title}</div>
                <div className="text-xs text-slate-400">
                  {new Date(r.redeemedAt).toLocaleString()}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-medium text-red-500">-{r.pointsCost} pts</span>
                <form action={deleteRedemptionAction}>
                  <input type="hidden" name="redemptionId" value={r.id} />
                  <button type="submit" className="text-xs text-slate-500 hover:text-red-600">
                    Undo
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
