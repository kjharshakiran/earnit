import { getMonthGrid } from "@/lib/monthGrid";
import { getMonthSummary } from "@/lib/calendar";
import { getDayTasks } from "@/lib/tasks";
import { todayStr } from "@/lib/dates";
import { MonthGridView } from "@/components/MonthGrid";
import { DayDetail } from "@/components/DayDetail";

export default async function AdminCalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string; date?: string }>;
}) {
  const params = await searchParams;
  const today = todayStr();
  const monthStr = params.month ?? today.slice(0, 7);
  const selectedDate = params.date;

  const grid = getMonthGrid(monthStr);
  const [summaries, dayTasks] = await Promise.all([
    getMonthSummary(grid.monthStart, grid.monthEnd),
    getDayTasks(selectedDate ?? today),
  ]);

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <MonthGridView
          grid={grid}
          basePath="/admin/calendar"
          summaries={summaries}
          selectedDate={selectedDate}
          today={today}
        />
      </div>
      <DayDetail date={selectedDate ?? today} tasks={dayTasks} />
    </div>
  );
}
