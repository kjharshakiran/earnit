import Link from "next/link";
import type { MonthGrid } from "@/lib/monthGrid";
import type { DaySummary } from "@/lib/types";

const WEEKDAY_LABELS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function cellClasses(date: string | null, today: string, summary?: DaySummary, selected?: boolean) {
  const base = "flex h-12 w-full flex-col items-center justify-center rounded-lg text-sm transition";
  if (!date) return `${base} invisible`;

  const ring = selected ? "ring-2 ring-slate-900" : "";
  if (!summary || summary.scheduled === 0) {
    return `${base} ${ring} bg-slate-50 text-slate-400 hover:bg-slate-100`;
  }
  if (summary.completed >= summary.scheduled) {
    return `${base} ${ring} bg-emerald-100 text-emerald-800 hover:bg-emerald-200`;
  }
  if (summary.completed > 0) {
    return `${base} ${ring} bg-amber-100 text-amber-800 hover:bg-amber-200`;
  }
  if (date < today) {
    return `${base} ${ring} bg-rose-50 text-rose-500 hover:bg-rose-100`;
  }
  if (date === today) {
    return `${base} ${ring} bg-sky-100 text-sky-800 hover:bg-sky-200`;
  }
  return `${base} ${ring} bg-slate-50 text-slate-500 hover:bg-slate-100`;
}

export function MonthGridView({
  grid,
  basePath,
  summaries,
  selectedDate,
  today,
}: {
  grid: MonthGrid;
  basePath: string;
  summaries: Map<string, DaySummary>;
  selectedDate?: string;
  today: string;
}) {
  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <Link
          href={`${basePath}?month=${grid.prevMonth}`}
          className="rounded-md px-2 py-1 text-sm text-slate-500 hover:bg-slate-100"
        >
          ← Prev
        </Link>
        <h2 className="font-semibold text-slate-900">{grid.monthLabel}</h2>
        <Link
          href={`${basePath}?month=${grid.nextMonth}`}
          className="rounded-md px-2 py-1 text-sm text-slate-500 hover:bg-slate-100"
        >
          Next →
        </Link>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-slate-400">
        {WEEKDAY_LABELS.map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>
      <div className="mt-1 flex flex-col gap-1">
        {grid.weeks.map((week, i) => (
          <div key={i} className="grid grid-cols-7 gap-1">
            {week.map((date, j) => {
              const summary = date ? summaries.get(date) : undefined;
              return date ? (
                <Link
                  key={j}
                  href={`${basePath}?month=${grid.monthStart.slice(0, 7)}&date=${date}`}
                  className={cellClasses(date, today, summary, date === selectedDate)}
                >
                  <span>{Number(date.slice(8, 10))}</span>
                  {summary && summary.scheduled > 0 && (
                    <span className="text-[10px] opacity-70">
                      {summary.completed}/{summary.scheduled}
                    </span>
                  )}
                </Link>
              ) : (
                <div key={j} className={cellClasses(null, today)} />
              );
            })}
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-500">
        <Legend color="bg-emerald-100" label="All done" />
        <Legend color="bg-amber-100" label="Partial" />
        <Legend color="bg-rose-50" label="Missed" />
        <Legend color="bg-sky-100" label="Today" />
        <Legend color="bg-slate-50" label="No tasks" />
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1">
      <span className={`h-3 w-3 rounded ${color} ring-1 ring-slate-200`} />
      {label}
    </span>
  );
}
