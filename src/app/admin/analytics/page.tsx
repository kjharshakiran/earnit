import { getDailyStats, getPointsSummary } from "@/lib/analytics";
import { DailyTasksChart } from "@/components/charts/DailyTasksChart";
import { PointsChart } from "@/components/charts/PointsChart";
import { Card } from "@/components/ui/Card";
import { StatTile } from "@/components/ui/StatTile";

export default async function AnalyticsPage() {
  const [data, summary] = await Promise.all([getDailyStats(30), getPointsSummary()]);

  const totalScheduled = data.reduce((s, d) => s + d.scheduled, 0);
  const totalCompleted = data.reduce((s, d) => s + d.completed, 0);
  const completionRate = totalScheduled > 0 ? Math.round((totalCompleted / totalScheduled) * 100) : 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile label="Points earned" value={summary.totalEarned} />
        <StatTile label="Points redeemed" value={summary.totalRedeemed} />
        <StatTile label="Current balance" value={summary.balance} />
        <StatTile label="30-day completion" value={`${completionRate}%`} />
      </div>

      <Card>
        <h2 className="mb-3 font-semibold text-slate-900">Tasks: scheduled vs. completed (30 days)</h2>
        <DailyTasksChart data={data} />
      </Card>

      <Card>
        <h2 className="mb-3 font-semibold text-slate-900">Cumulative points earned (30 days)</h2>
        <PointsChart data={data} />
      </Card>
    </div>
  );
}
