"use client";

import { useRef, useState } from "react";
import { createTaskAction, updateTaskAction } from "./actions";
import type { Task } from "@/lib/types";

const DAYS = [
  { value: 0, label: "Sun" },
  { value: 1, label: "Mon" },
  { value: 2, label: "Tue" },
  { value: 3, label: "Wed" },
  { value: 4, label: "Thu" },
  { value: 5, label: "Fri" },
  { value: 6, label: "Sat" },
];

export function TaskForm({
  parents,
  task,
  onDone,
}: {
  parents: { id: string; name: string }[];
  task?: Task;
  onDone?: () => void;
}) {
  const [type, setType] = useState<"recurring" | "oneoff">(task?.type ?? "recurring");
  const formRef = useRef<HTMLFormElement>(null);
  const isEdit = Boolean(task);

  return (
    <form
      ref={formRef}
      action={async (formData) => {
        if (isEdit && task) {
          formData.set("taskId", task.id);
          await updateTaskAction(formData);
          onDone?.();
        } else {
          await createTaskAction(formData);
          formRef.current?.reset();
          setType("recurring");
        }
      }}
      className={
        isEdit
          ? "flex flex-col gap-3 rounded-xl bg-slate-50 p-4"
          : "flex flex-col gap-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"
      }
    >
      {!isEdit && <h2 className="font-semibold text-slate-900">Add a task</h2>}
      <div className="flex gap-3">
        <div className="flex-1">
          <label className="mb-1 block text-xs font-medium text-slate-500">Title</label>
          <input
            name="title"
            required
            defaultValue={task?.title}
            placeholder="Brush teeth"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
          />
        </div>
        <div className="w-24">
          <label className="mb-1 block text-xs font-medium text-slate-500">Points</label>
          <input
            name="points"
            type="number"
            min={1}
            defaultValue={task?.points ?? 5}
            required
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex gap-4 text-sm">
        <label className="flex items-center gap-1.5">
          <input
            type="radio"
            name="type"
            value="recurring"
            checked={type === "recurring"}
            onChange={() => setType("recurring")}
          />
          Repeats weekly
        </label>
        <label className="flex items-center gap-1.5">
          <input
            type="radio"
            name="type"
            value="oneoff"
            checked={type === "oneoff"}
            onChange={() => setType("oneoff")}
          />
          One-time
        </label>
      </div>

      {type === "recurring" ? (
        <div className="flex flex-wrap gap-2">
          {DAYS.map((d) => (
            <label
              key={d.value}
              className="flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-xs"
            >
              <input
                type="checkbox"
                name="daysOfWeek"
                value={d.value}
                defaultChecked={task ? (task.daysOfWeek ?? []).includes(d.value) : true}
              />
              {d.label}
            </label>
          ))}
        </div>
      ) : (
        <div className="w-40">
          <label className="mb-1 block text-xs font-medium text-slate-500">Date</label>
          <input
            name="date"
            type="date"
            required
            defaultValue={task?.date}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
          />
        </div>
      )}

      <div>
        <label className="mb-1 block text-xs font-medium text-slate-500">Applies to</label>
        <div className="flex gap-4 text-sm">
          <label className="flex items-center gap-1.5">
            <input
              type="radio"
              name="custodyParentId"
              value=""
              defaultChecked={!task?.custodyParentId}
            />
            Always
          </label>
          {parents.map((p) => (
            <label key={p.id} className="flex items-center gap-1.5">
              <input
                type="radio"
                name="custodyParentId"
                value={p.id}
                defaultChecked={task?.custodyParentId === p.id}
              />
              {p.name}&apos;s weeks only
            </label>
          ))}
        </div>
      </div>

      <div className="mt-1 flex gap-2">
        <button
          type="submit"
          className="self-start rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          {isEdit ? "Save" : "Add task"}
        </button>
        {isEdit && (
          <button
            type="button"
            onClick={onDone}
            className="self-start rounded-lg px-4 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
