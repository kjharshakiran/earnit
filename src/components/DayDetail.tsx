import { formatDateStr } from "@/lib/dates";
import type { DayTask } from "@/lib/types";

export function DayDetail({ date, tasks }: { date: string; tasks: DayTask[] }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <h3 className="font-semibold text-slate-900">{formatDateStr(date)}</h3>
      {tasks.length === 0 ? (
        <p className="mt-2 text-sm text-slate-500">No tasks scheduled for this day.</p>
      ) : (
        <ul className="mt-3 flex flex-col gap-2">
          {tasks.map((t) => (
            <li
              key={t.id}
              className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-sm"
            >
              <span className={t.completed ? "text-slate-500 line-through" : "text-slate-900"}>
                {t.title}
              </span>
              <span
                className={`text-xs font-medium ${
                  t.completed ? "text-emerald-600" : "text-slate-400"
                }`}
              >
                {t.completed ? `✓ +${t.points}` : `${t.points} pts`}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
