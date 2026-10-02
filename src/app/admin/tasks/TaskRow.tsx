"use client";

import { useState } from "react";
import type { Task } from "@/lib/types";
import { TaskForm } from "./TaskForm";
import { deleteTaskAction, setTaskActiveAction } from "./actions";
import { KID_NAME, APP_NAME } from "@/lib/family";

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function TaskRow({
  task,
  parents,
  parentNameById,
}: {
  task: Task;
  parents: { id: string; name: string }[];
  parentNameById: Map<string, string>;
}) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return <TaskForm parents={parents} task={task} onDone={() => setEditing(false)} />;
  }

  return (
    <li
      className={`flex items-center justify-between rounded-lg border px-3 py-2 text-sm ${
        task.active ? "border-slate-100" : "border-slate-100 opacity-50"
      }`}
    >
      <div>
        <div className="flex items-center gap-2">
          <span className="font-medium text-slate-900">{task.title}</span>
          <span className="text-xs text-slate-400">{task.points} pts</span>
          {task.createdByRole === "kid" && (
            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
              {KID_NAME} added
            </span>
          )}
          {task.custodyParentId && (
            <span className="rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-medium text-sky-700">
              {parentNameById.get(task.custodyParentId) ?? "?"}&apos;s weeks only
            </span>
          )}
        </div>
        <div className="text-xs text-slate-400">
          {task.type === "recurring"
            ? (task.daysOfWeek ?? []).map((d) => DAY_LABELS[d]).join(", ")
            : task.date}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="text-xs text-slate-500 hover:text-slate-900"
        >
          Edit
        </button>
        <form action={setTaskActiveAction}>
          <input type="hidden" name="taskId" value={task.id} />
          <input type="hidden" name="active" value={(!task.active).toString()} />
          <button type="submit" className="text-xs text-slate-500 hover:text-slate-900">
            {task.active ? "Pause" : "Resume"}
          </button>
        </form>
        <form action={deleteTaskAction}>
          <input type="hidden" name="taskId" value={task.id} />
          <button type="submit" className="text-xs text-red-500 hover:text-red-700">
            Delete
          </button>
        </form>
      </div>
    </li>
  );
}
