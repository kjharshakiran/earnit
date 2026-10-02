import { getDailyStats, getPointsSummary } from "@/lib/analytics";
import { getStreakMilestones, getPointsMilestones } from "@/lib/badges";
import { PointsChart } from "@/components/charts/PointsChart";
import { StatTile } from "@/components/ui/StatTile";
import { Card } from "@/components/ui/Card";
import { MilestoneBadges } from "@/components/MilestoneBadges";

export default async function KidHistoryPage() {
  const [data, summary] = await Promise.all([getDailyStats(30), getPointsSummary()]);
  const streakMilestones = getStreakMilestones(summary.currentStreak);
  const pointsMilestones = getPointsMilestones(summary.totalEarned);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-3 gap-3">
        <StatTile label="Points earned" value={summary.totalEarned} />
        <StatTile label="Points redeemed" value={summary.totalRedeemed} />
        <StatTile label="Streak" value={`🔥 ${summary.currentStreak}d`} />
      </div>

      <Card>
        <h2 className="mb-4 font-semibold text-slate-900">Badges</h2>
        <div className="flex flex-col gap-4">
          <MilestoneBadges title="Streaks" milestones={streakMilestones} />
          <MilestoneBadges title="Points earned" milestones={pointsMilestones} />
        </div>
      </Card>

      <Card>
        <h2 className="mb-3 font-semibold text-slate-900">Points over the last 30 days</h2>
        <PointsChart data={data} />
      </Card>
    </div>
  );
}
