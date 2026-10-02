function pad(n: number): string {
  return String(n).padStart(2, "0");
}

export interface MonthGrid {
  weeks: (string | null)[][];
  monthLabel: string;
  prevMonth: string;
  nextMonth: string;
  monthStart: string;
  monthEnd: string;
}

/** Builds a Sunday-start calendar grid (with null padding cells) for `monthStr` (YYYY-MM). */
export function getMonthGrid(monthStr: string): MonthGrid {
  const [year, month] = monthStr.split("-").map(Number);
  const firstOfMonth = new Date(year, month - 1, 1);
  const startDow = firstOfMonth.getDay();
  const daysInMonth = new Date(year, month, 0).getDate();

  const cells: (string | null)[] = [];
  for (let i = 0; i < startDow; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(`${year}-${pad(month)}-${pad(d)}`);
  }
  while (cells.length % 7 !== 0) cells.push(null);

  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  const monthLabel = firstOfMonth.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
  const prevDate = new Date(year, month - 2, 1);
  const nextDate = new Date(year, month, 1);

  return {
    weeks,
    monthLabel,
    prevMonth: `${prevDate.getFullYear()}-${pad(prevDate.getMonth() + 1)}`,
    nextMonth: `${nextDate.getFullYear()}-${pad(nextDate.getMonth() + 1)}`,
    monthStart: `${year}-${pad(month)}-01`,
    monthEnd: `${year}-${pad(month)}-${pad(daysInMonth)}`,
  };
}
