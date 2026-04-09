import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";

type Task = {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
};

type TaskFilter = "all" | "completed" | "incomplete";

type ApiResponse<T> = {
  success: boolean;
  data?: T;
  error?: string;
};

async function parseResponse<T>(response: Response): Promise<T> {
  const payload = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !payload.success || payload.data === undefined) {
    throw new Error(
      payload.error || "Something went wrong while processing your request.",
    );
  }

  return payload.data;
}

function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [filter, setFilter] = useState<TaskFilter>("all");
  const [error, setError] = useState<string | null>(null);

  const totalTasks = tasks.length;
  const completedCount = useMemo(
    () => tasks.filter((task) => task.completed).length,
    [tasks],
  );
  const visibleTasks = useMemo(() => {
    if (filter === "completed") {
      return tasks.filter((task) => task.completed);
    }

    if (filter === "incomplete") {
      return tasks.filter((task) => !task.completed);
    }

    return tasks;
  }, [filter, tasks]);

  const fetchTasks = async () => {
    try {
      setError(null);
      setIsLoading(true);
      const data = await parseResponse<Task[]>(await fetch("/tasks"));
      setTasks(data);
    } catch (fetchError) {
      setError(
        fetchError instanceof Error
          ? fetchError.message
          : "Unable to load tasks.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void fetchTasks();
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!title.trim()) {
      setError("Please enter a task title.");
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);

      const data = await parseResponse<Task>(
        await fetch("/tasks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title }),
        }),
      );

      setTasks((prev) => [data, ...prev]);
      setTitle("");
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to create task.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleTaskStatus = async (task: Task) => {
    try {
      setActiveTaskId(task.id);
      setError(null);

      const updatedTask = await parseResponse<Task>(
        await fetch(`/tasks/${task.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ completed: !task.completed }),
        }),
      );

      setTasks((prev) =>
        prev.map((item) => (item.id === updatedTask.id ? updatedTask : item)),
      );
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : "Unable to update task.",
      );
    } finally {
      setActiveTaskId(null);
    }
  };

  const deleteTask = async (taskId: string) => {
    try {
      setActiveTaskId(taskId);
      setError(null);

      await parseResponse<Task>(
        await fetch(`/tasks/${taskId}`, {
          method: "DELETE",
        }),
      );

      setTasks((prev) => prev.filter((task) => task.id !== taskId));
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Unable to delete task.",
      );
    } finally {
      setActiveTaskId(null);
    }
  };

  const startEditing = (task: Task) => {
    setEditingTaskId(task.id);
    setEditingTitle(task.title);
    setError(null);
  };

  const cancelEditing = () => {
    setEditingTaskId(null);
    setEditingTitle("");
  };

  const saveTaskTitle = async (taskId: string) => {
    if (!editingTitle.trim()) {
      setError("Task title cannot be empty.");
      return;
    }

    try {
      setActiveTaskId(taskId);
      setError(null);

      const updatedTask = await parseResponse<Task>(
        await fetch(`/tasks/${taskId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: editingTitle.trim() }),
        }),
      );

      setTasks((prev) =>
        prev.map((task) => (task.id === updatedTask.id ? updatedTask : task)),
      );
      cancelEditing();
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : "Unable to update task title.",
      );
    } finally {
      setActiveTaskId(null);
    }
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col px-4 py-10 sm:px-6">
      <section className="rounded-3xl border border-white/50 bg-[var(--card-bg)] p-6 shadow-xl backdrop-blur-md sm:p-8">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-[var(--accent)]">
              Task Manager
            </p>
            <h1 className="text-3xl font-bold leading-tight sm:text-4xl">
              Ship your day in small wins
            </h1>
          </div>
          <div className="rounded-2xl bg-white/80 px-4 py-3 text-sm text-[var(--soft-ink)] shadow-sm">
            <p>Total: {totalTasks}</p>
            <p>Completed: {completedCount}</p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mb-6 flex flex-col gap-3 sm:flex-row"
        >
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Add a task title"
            className="w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-base outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            disabled={isSubmitting}
          />
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-2xl bg-teal-700 px-5 py-3 font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-teal-400"
          >
            {isSubmitting ? "Adding..." : "Add Task"}
          </button>
        </form>

        <div className="mb-6 flex flex-wrap gap-2">
          {(["all", "completed", "incomplete"] as TaskFilter[]).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                filter === item
                  ? "bg-teal-700 text-white"
                  : "bg-white text-zinc-700 hover:bg-zinc-100"
              }`}
            >
              {item.charAt(0).toUpperCase() + item.slice(1)}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 bg-white/60 px-4 py-8 text-center text-[var(--soft-ink)]">
            Loading tasks...
          </div>
        ) : visibleTasks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 bg-white/60 px-4 py-8 text-center text-[var(--soft-ink)]">
            No tasks match this filter.
          </div>
        ) : (
          <ul className="space-y-3">
            {visibleTasks.map((task) => {
              const isProcessing = activeTaskId === task.id;
              const isEditing = editingTaskId === task.id;

              return (
                <li
                  key={task.id}
                  className="flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
                >
                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => void toggleTaskStatus(task)}
                      disabled={isProcessing || isEditing}
                      className="h-5 w-5 accent-teal-700"
                    />
                    {isEditing ? (
                      <input
                        value={editingTitle}
                        onChange={(event) =>
                          setEditingTitle(event.target.value)
                        }
                        className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
                        disabled={isProcessing}
                      />
                    ) : (
                      <span
                        className={`text-base ${task.completed ? "text-zinc-400 line-through" : "text-zinc-800"}`}
                      >
                        {task.title}
                      </span>
                    )}
                  </label>

                  <div className="flex flex-wrap gap-2">
                    {isEditing ? (
                      <>
                        <button
                          onClick={() => void saveTaskTitle(task.id)}
                          disabled={isProcessing}
                          className="rounded-xl bg-teal-700 px-3 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {isProcessing ? "Saving..." : "Save"}
                        </button>
                        <button
                          onClick={cancelEditing}
                          disabled={isProcessing}
                          className="rounded-xl border border-zinc-300 px-3 py-2 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-100"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => startEditing(task)}
                        disabled={isProcessing}
                        className="rounded-xl border border-zinc-300 px-3 py-2 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Edit
                      </button>
                    )}

                    <button
                      onClick={() => void deleteTask(task.id)}
                      disabled={isProcessing}
                      className="rounded-xl border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isProcessing ? "Working..." : "Delete"}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}

export default App;
