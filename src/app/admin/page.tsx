import Link from "next/link";
import { getDayTasks } from "@/lib/tasks";
import { getPointsSummary } from "@/lib/analytics";
import { getParents } from "@/lib/auth";
import { custodyParentIdForDate, getCustodySchedule } from "@/lib/custody";
import { todayStr, formatDateStr } from "@/lib/dates";
import { Card } from "@/components/ui/Card";
import { StatTile } from "@/components/ui/StatTile";
import { KID_NAME, APP_NAME } from "@/lib/family";

export default async function AdminDashboard() {
  const today = todayStr();
  const [tasks, summary, schedule, parents] = await Promise.all([
    getDayTasks(today),
    getPointsSummary(),
    getCustodySchedule(),
    getParents(),
  ]);
  const completedCount = tasks.filter((t) => t.completed).length;
  const todayParentId = custodyParentIdForDate(schedule, today);
  const todayParentName = parents.find((p) => p.id === todayParentId)?.name;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-3 gap-3">
        <StatTile label="Points balance" value={summary.balance} />
        <StatTile label="Current streak" value={`🔥 ${summary.currentStreak}d`} />
        <StatTile label="Today" value={`${completedCount}/${tasks.length}`} />
      </div>

      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold text-slate-900">
            {formatDateStr(today)}
            {todayParentName && (
              <span className="ml-2 text-xs font-medium text-slate-400">With {todayParentName}</span>
            )}
          </h2>
          <Link href="/admin/tasks" className="text-sm text-indigo-600 hover:text-indigo-700">
            Manage tasks →
          </Link>
        </div>
        {tasks.length === 0 ? (
          <p className="text-sm text-slate-500">No tasks scheduled for today.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {tasks.map((t) => (
              <li
                key={t.id}
                className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-sm"
              >
                <span className="flex items-center gap-2">
                  <span className={t.completed ? "text-slate-500 line-through" : "text-slate-900"}>
                    {t.title}
                  </span>
                  {t.createdByRole === "kid" && (
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                      {KID_NAME} added
                    </span>
                  )}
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
      </Card>
    </div>
  );
}
