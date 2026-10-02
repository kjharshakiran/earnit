"use client";

import { useRef, useState } from "react";
import type { Reward } from "@/lib/types";
import { deleteRewardAction, setRewardActiveAction, updateRewardAction } from "./actions";

export function RewardRow({ reward }: { reward: Reward }) {
  const [editing, setEditing] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  if (editing) {
    return (
      <li className="rounded-lg bg-slate-50 p-3">
        <form
          ref={formRef}
          action={async (formData) => {
            formData.set("rewardId", reward.id);
            await updateRewardAction(formData);
            setEditing(false);
          }}
          className="flex items-end gap-3"
        >
          <div className="flex-1">
            <label className="mb-1 block text-xs font-medium text-slate-500">Title</label>
            <input
              name="title"
              required
              defaultValue={reward.title}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
            />
          </div>
          <div className="w-28">
            <label className="mb-1 block text-xs font-medium text-slate-500">Points cost</label>
            <input
              name="pointsCost"
              type="number"
              min={1}
              defaultValue={reward.pointsCost}
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Save
          </button>
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100"
          >
            Cancel
          </button>
        </form>
      </li>
    );
  }

  return (
    <li
      className={`flex items-center justify-between rounded-lg border px-3 py-2 text-sm ${
        reward.active ? "border-slate-100" : "border-slate-100 opacity-50"
      }`}
    >
      <span className="font-medium text-slate-900">
        {reward.title} <span className="text-xs text-slate-400">— {reward.pointsCost} pts</span>
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="text-xs text-slate-500 hover:text-slate-900"
        >
          Edit
        </button>
        <form action={setRewardActiveAction}>
          <input type="hidden" name="rewardId" value={reward.id} />
          <input type="hidden" name="active" value={(!reward.active).toString()} />
          <button type="submit" className="text-xs text-slate-500 hover:text-slate-900">
            {reward.active ? "Hide" : "Show"}
          </button>
        </form>
        <form action={deleteRewardAction}>
          <input type="hidden" name="rewardId" value={reward.id} />
          <button type="submit" className="text-xs text-red-500 hover:text-red-700">
            Delete
          </button>
        </form>
      </div>
    </li>
  );
}
