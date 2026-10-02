import type { Milestone } from "@/lib/badges";

export function MilestoneBadges({ title, milestones }: { title: string; milestones: Milestone[] }) {
  return (
    <div>
      <h3 className="mb-2 text-xs font-medium text-slate-500">{title}</h3>
      <div className="flex flex-wrap gap-2">
        {milestones.map((m) => (
          <div
            key={m.key}
            className={`flex flex-col items-center gap-1 rounded-xl px-3 py-2 text-center ${
              m.achieved ? "bg-amber-50 ring-1 ring-amber-200" : "bg-slate-50 ring-1 ring-slate-100"
            }`}
          >
            <span className={`text-xl ${m.achieved ? "" : "opacity-25 grayscale"}`}>{m.emoji}</span>
            <span className={`text-[10px] font-medium ${m.achieved ? "text-amber-700" : "text-slate-400"}`}>
              {m.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
