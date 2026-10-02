import { getAllTasks } from "@/lib/tasks";
import { getParents } from "@/lib/auth";
import { TaskForm } from "./TaskForm";
import { TaskRow } from "./TaskRow";

export default async function TasksPage() {
  const [tasks, parents] = await Promise.all([getAllTasks(), getParents()]);
  const parentNameById = new Map(parents.map((p) => [p.id, p.name]));

  return (
    <div className="flex flex-col gap-6">
      <TaskForm parents={parents} />

      <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 className="mb-3 font-semibold text-slate-900">All tasks</h2>
        {tasks.length === 0 ? (
          <p className="text-sm text-slate-500">No tasks yet.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {tasks.map((t) => (
              <TaskRow key={t.id} task={t} parents={parents} parentNameById={parentNameById} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
