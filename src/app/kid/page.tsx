import Link from "next/link";
import { getDayTasks } from "@/lib/tasks";
import { getParents } from "@/lib/auth";
import { custodyParentIdForDate, getCustodySchedule } from "@/lib/custody";
import { getAllRewards, getPointsBalance } from "@/lib/points";
import { getGoalRewardId } from "@/lib/goal";
import { todayStr, formatDateStr } from "@/lib/dates";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ProgressBar";
import { TaskItem } from "./TaskItem";
import { KID_NAME, APP_NAME } from "@/lib/family";

export default async function KidTodayPage() {
  const today = todayStr();
  const [tasks, schedule, parents, balance, goalRewardId, rewards] = await Promise.all([
    getDayTasks(today),
    getCustodySchedule(),
    getParents(),
    getPointsBalance(),
    getGoalRewardId(),
    getAllRewards(),
  ]);
  const todayParentId = custodyParentIdForDate(schedule, today);
  const todayParentName = parents.find((p) => p.id === todayParentId)?.name;
  const goalReward = rewards.find((r) => r.id === goalRewardId);
  const allDone = tasks.length > 0 && tasks.every((t) => t.completed);

  return (
    <div className="flex flex-col gap-6">
      {allDone && (
        <div className="animate-celebrate relative overflow-hidden rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-4 text-center text-white shadow-sm">
          <span className="text-lg font-semibold">🎉 All done for today! Great job, {KID_NAME}! 🎉</span>
        </div>
      )}

      {goalReward && (
        <Card>
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="font-medium text-slate-900">🎯 Goal: {goalReward.title}</span>
            <span className="text-slate-500">
              {Math.min(balance, goalReward.pointsCost)} / {goalReward.pointsCost} pts
            </span>
          </div>
          <ProgressBar current={balance} target={goalReward.pointsCost} />
        </Card>
      )}
      {!goalReward && (
        <Card className="text-sm text-slate-500">
          No goal set yet.{" "}
          <Link href="/kid/rewards" className="font-medium text-amber-600 hover:text-amber-700">
            Pick a reward to work toward →
          </Link>
        </Card>
      )}

      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h1 className="font-semibold text-slate-900">{formatDateStr(today)}</h1>
          {todayParentName && (
            <span className="text-xs font-medium text-slate-500">With {todayParentName}</span>
          )}
        </div>
        {tasks.length === 0 ? (
          <p className="text-sm text-slate-500">No tasks today.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {tasks.map((t) => (
              <TaskItem key={t.id} task={t} />
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
