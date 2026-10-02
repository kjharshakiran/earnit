"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DailyPoint } from "@/lib/analytics";

export function PointsChart({ data }: { data: DailyPoint[] }) {
  const chartData = data.reduce<{ date: string; Points: number; Cumulative: number }[]>(
    (acc, d) => {
      const previous = acc.length > 0 ? acc[acc.length - 1].Cumulative : 0;
      acc.push({ date: d.date.slice(5), Points: d.pointsEarned, Cumulative: previous + d.pointsEarned });
      return acc;
    },
    [],
  );

  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="date" tick={{ fontSize: 11 }} interval="preserveStartEnd" />
        <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
        <Tooltip />
        <Line type="monotone" dataKey="Cumulative" stroke="#0f172a" strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}
