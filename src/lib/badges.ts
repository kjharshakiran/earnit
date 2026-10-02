export interface Milestone {
  key: string;
  label: string;
  emoji: string;
  achieved: boolean;
}

const STREAK_DAYS = [3, 7, 14, 30];
const POINTS_THRESHOLDS = [50, 200, 500, 1000];

export function getStreakMilestones(currentStreak: number): Milestone[] {
  return STREAK_DAYS.map((days) => ({
    key: `streak-${days}`,
    label: `${days}-Day Streak`,
    emoji: days >= 30 ? "🏆" : days >= 14 ? "⚡" : "🔥",
    achieved: currentStreak >= days,
  }));
}

export function getPointsMilestones(totalEarned: number): Milestone[] {
  return POINTS_THRESHOLDS.map((points) => ({
    key: `points-${points}`,
    label: `${points} Points`,
    emoji: points >= 1000 ? "👑" : points >= 500 ? "💫" : points >= 200 ? "🌟" : "⭐",
    achieved: totalEarned >= points,
  }));
}
