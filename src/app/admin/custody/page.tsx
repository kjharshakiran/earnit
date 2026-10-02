import { getParents } from "@/lib/auth";
import { custodyParentIdForDate, getCustodySchedule } from "@/lib/custody";
import { todayStr } from "@/lib/dates";
import { setCustodyScheduleAction } from "./actions";
import { KID_NAME, APP_NAME } from "@/lib/family";

export default async function CustodyPage() {
  const [parents, schedule] = await Promise.all([getParents(), getCustodySchedule()]);
  const nameById = new Map(parents.map((p) => [p.id, p.name]));
  const todayParentId = custodyParentIdForDate(schedule, todayStr());

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h1 className="mb-1 font-semibold text-slate-900">Custody schedule</h1>
        <p className="mb-4 text-sm text-slate-500">
          Set this up once — {KID_NAME}&apos;s schedule alternates automatically forever. Tasks can
          then be scoped to &quot;only during my time.&quot;
        </p>

        {schedule ? (
          <div className="mb-4 rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-700">
            Currently: <span className="font-medium">{nameById.get(schedule.anchorParentId) ?? "—"}</span>{" "}
            started {schedule.anchorDate}, alternating every {schedule.periodDays} days with{" "}
            <span className="font-medium">{nameById.get(schedule.otherParentId) ?? "—"}</span>.
            <br />
            Today is{" "}
            <span className="font-medium">
              {todayParentId ? (nameById.get(todayParentId) ?? "—") : "unknown"}
            </span>
            &apos;s time.
          </div>
        ) : (
          <p className="mb-4 text-sm text-amber-600">No schedule set yet — custody-scoped tasks will show every day until this is configured.</p>
        )}

        <form action={setCustodyScheduleAction} className="flex flex-wrap items-end gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">Starts with</label>
            <select
              name="anchorParentId"
              required
              defaultValue={schedule?.anchorParentId}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
            >
              {parents.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">Starting on</label>
            <input
              name="anchorDate"
              type="date"
              required
              defaultValue={schedule?.anchorDate}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">
              Block length (days)
            </label>
            <input
              name="periodDays"
              type="number"
              min={1}
              defaultValue={schedule?.periodDays ?? 14}
              required
              className="w-28 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Save
          </button>
        </form>
      </div>
    </div>
  );
}
