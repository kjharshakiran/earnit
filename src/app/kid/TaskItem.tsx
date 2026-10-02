"use client";

import { useEffect, useRef, useState } from "react";
import type { DayTask } from "@/lib/types";
import { completeTaskAction, uncompleteTaskAction } from "./actions";

const CONFETTI = ["🎉", "✨", "⭐", "🎊", "💥"];

function tierFor(points: number): "small" | "medium" | "large" {
  if (points >= 10) return "large";
  if (points >= 5) return "medium";
  return "small";
}

export function TaskItem({ task }: { task: DayTask }) {
  const [celebrating, setCelebrating] = useState(false);
  const wasCompleted = useRef(task.completed);

  useEffect(() => {
    if (task.completed && !wasCompleted.current) {
      setCelebrating(true);
      const timeout = setTimeout(() => setCelebrating(false), 1000);
      wasCompleted.current = true;
      return () => clearTimeout(timeout);
    }
    wasCompleted.current = task.completed;
  }, [task.completed]);

  const tier = tierFor(task.points);

  return (
    <li
      className={`relative flex items-center justify-between overflow-visible rounded-xl border px-4 py-3 ${
        task.completed ? "border-emerald-100 bg-emerald-50" : "border-slate-100"
      } ${celebrating ? "animate-task-pop" : ""}`}
    >
      <form action={task.completed ? uncompleteTaskAction : completeTaskAction}>
        <input
          type="hidden"
          name={task.completed ? "completionId" : "taskId"}
          value={task.completed ? task.completionId : task.id}
        />
        <button type="submit" className="flex items-center gap-3 text-left">
          <span
            className={`flex h-7 w-7 items-center justify-center rounded-full border-2 text-base ${
              task.completed ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-300"
            } ${celebrating ? "animate-check-pop" : ""}`}
          >
            {task.completed ? "✓" : ""}
          </span>
          <span
            className={
              task.completed ? "text-slate-500 line-through" : "text-base font-medium text-slate-900"
            }
          >
            {task.title}
          </span>
        </button>
      </form>
      <span className="text-sm font-medium text-amber-600">+{task.points}</span>

      {celebrating && tier !== "small" && (
        <span className="animate-float-up pointer-events-none absolute left-9 top-0 text-sm font-bold text-amber-500">
          +{task.points}
        </span>
      )}

      {celebrating && tier === "large" && (
        <div className="pointer-events-none absolute inset-0">
          {CONFETTI.map((emoji, i) => {
            const angle = (i / CONFETTI.length) * 2 * Math.PI;
            const tx = Math.round(Math.cos(angle) * 36);
            const ty = Math.round(Math.sin(angle) * 36 - 10);
            const rot = i % 2 === 0 ? 45 : -45;
            return (
              <span
                key={i}
                className="animate-confetti absolute left-4 top-1/2 text-sm"
                style={
                  {
                    "--tx": `${tx}px`,
                    "--ty": `${ty}px`,
                    "--rot": `${rot}deg`,
                    animationDelay: `${i * 40}ms`,
                  } as React.CSSProperties
                }
              >
                {emoji}
              </span>
            );
          })}
        </div>
      )}
    </li>
  );
}
