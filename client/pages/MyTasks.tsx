import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Check, ChevronDown, ListChecks, Search, SearchX } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  OverdueTag,
  PriorityChip,
  StatusChip,
} from "@/components/app/primitives";
import { TaskPanel } from "@/components/app/task-views";
import {
  PRIORITIES,
  TASK_STATUSES,
  TODAY,
  formatDate,
  getProject,
  isDueToday,
  isOverdue,
  myTaskRecords,
  projects,
  relativeDue,
  type Task,
  type TaskStatus,
} from "@/lib/mock-data";

type Section = "all" | "upcoming" | "today" | "overdue" | "completed";

const sections: { id: Section; label: string }[] = [
  { id: "all", label: "All" },
  { id: "upcoming", label: "Upcoming" },
  { id: "today", label: "Due Today" },
  { id: "overdue", label: "Overdue" },
  { id: "completed", label: "Completed" },
];

const inSection = (t: Task, s: Section) => {
  switch (s) {
    case "upcoming":
      return t.status !== "Completed" && !!t.due && t.due > TODAY;
    case "today":
      return isDueToday(t);
    case "overdue":
      return isOverdue(t);
    case "completed":
      return t.status === "Completed";
    default:
      return true;
  }
};

const emptyCopy: Record<Section, [string, string]> = {
  all: ["Nothing assigned to you", "Tasks assigned to you will show up here."],
  upcoming: [
    "No upcoming tasks",
    "Nothing is scheduled beyond today. Enjoy the breathing room.",
  ],
  today: ["Nothing due today", "You're clear for the rest of the day."],
  overdue: ["Nothing is overdue", "Nice work. You're all caught up."],
  completed: [
    "No completed tasks yet",
    "Finished tasks will be collected here.",
  ],
};

function StatusMenu({
  task,
  onStatus,
}: {
  task: Task;
  onStatus: (id: string, s: TaskStatus) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          onClick={(e) => e.stopPropagation()}
          className="group inline-flex items-center gap-0.5 rounded-full"
          aria-label={`Status: ${task.status}. Change status`}
        >
          <StatusChip status={task.status} />
          <ChevronDown
            className="h-3.5 w-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
            aria-hidden
          />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" onClick={(e) => e.stopPropagation()}>
        {TASK_STATUSES.map((s) => (
          <DropdownMenuItem key={s} onSelect={() => onStatus(task.id, s)}>
            <span className="flex-1">{s}</span>
            {s === task.status && <Check className="ml-3 h-4 w-4" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function DueLabel({ task }: { task: Task }) {
  if (isOverdue(task)) return <OverdueTag label={relativeDue(task.due)} />;
  return (
    <span
      className={cn(
        "whitespace-nowrap text-xs font-medium",
        isDueToday(task) ? "text-foreground" : "text-muted-foreground",
      )}
    >
      {task.status === "Completed" ? formatDate(task.due) : relativeDue(task.due)}
    </span>
  );
}

export default function MyTasks() {
  const [tasks, setTasks] = useState<Task[]>(myTaskRecords);
  const [section, setSection] = useState<Section>("all");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [priority, setPriority] = useState("all");
  const [project, setProject] = useState("all");
  const [openId, setOpenId] = useState<string | null>(null);

  const counts = useMemo(
    () =>
      Object.fromEntries(
        sections.map((s) => [s.id, tasks.filter((t) => inSection(t, s.id)).length]),
      ) as Record<Section, number>,
    [tasks],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tasks
      .filter(
        (t) =>
          inSection(t, section) &&
          (!q ||
            t.title.toLowerCase().includes(q) ||
            t.id.toLowerCase().includes(q)) &&
          (status === "all" || t.status === status) &&
          (priority === "all" || t.priority === priority) &&
          (project === "all" || t.project === project),
      )
      .sort((a, b) => (a.due ?? "9999").localeCompare(b.due ?? "9999"));
  }, [tasks, section, query, status, priority, project]);

  const filtersActive =
    !!query || status !== "all" || priority !== "all" || project !== "all";

  const clearFilters = () => {
    setQuery("");
    setStatus("all");
    setPriority("all");
    setProject("all");
  };

  const updateStatus = (id: string, next: TaskStatus) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status: next } : t)));
    toast.success(`Status updated to ${next}`);
  };

  const openTask = tasks.find((t) => t.id === openId) ?? null;
  const cols = "lg:grid lg:grid-cols-[minmax(0,1fr)_170px_150px_96px_130px]";
  const [emptyTitle, emptyBody] = filtersActive
    ? ["No tasks match your filters", "Try a different search, or clear the filters."]
    : emptyCopy[section];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">My Tasks</h1>
        <p className="mt-1.5 text-muted-foreground">
          Everything assigned to you, across every project.
        </p>
      </header>

      <div
        role="tablist"
        aria-label="Task sections"
        className="flex gap-6 overflow-x-auto border-b border-border"
      >
        {sections.map((s) => (
          <button
            key={s.id}
            role="tab"
            aria-selected={section === s.id}
            onClick={() => setSection(s.id)}
            className={cn(
              "-mb-px flex shrink-0 items-center gap-2 border-b-2 px-1 pb-3 pt-1 text-sm font-semibold transition-colors",
              section === s.id
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {s.label}
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-xs",
                s.id === "overdue" && counts.overdue > 0
                  ? "bg-red-50 text-red-800"
                  : "bg-secondary",
              )}
            >
              {counts[s.id]}
            </span>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search my tasks"
            placeholder="Search my tasks"
            className="h-10 bg-card pl-9"
          />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger
            className="h-10 w-[calc(50%-4px)] bg-card sm:w-[150px]"
            aria-label="Filter by status"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {TASK_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={priority} onValueChange={setPriority}>
          <SelectTrigger
            className="h-10 w-[calc(50%-4px)] bg-card sm:w-[150px]"
            aria-label="Filter by priority"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All priorities</SelectItem>
            {PRIORITIES.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={project} onValueChange={setProject}>
          <SelectTrigger
            className="h-10 w-full bg-card sm:w-[190px]"
            aria-label="Filter by project"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All projects</SelectItem>
            {projects.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-muted-foreground">
            {filtersActive ? (
              <SearchX className="h-5 w-5" aria-hidden />
            ) : (
              <ListChecks className="h-5 w-5" aria-hidden />
            )}
          </span>
          <h2 className="mt-4 font-semibold">{emptyTitle}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{emptyBody}</p>
          {filtersActive && (
            <Button variant="outline" className="mt-5" onClick={clearFilters}>
              Clear filters
            </Button>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <div
            className={cn(
              "hidden items-center gap-4 border-b border-border bg-secondary/50 px-5 py-2.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground",
              cols,
            )}
          >
            <span>Task</span>
            <span>Project</span>
            <span>Status</span>
            <span>Priority</span>
            <span>Due</span>
          </div>
          <ul className="divide-y divide-border">
            {filtered.map((t) => {
              const p = getProject(t.project);
              return (
                <li
                  key={t.id}
                  onClick={() => setOpenId(t.id)}
                  className={cn(
                    "flex cursor-pointer flex-col gap-2.5 px-5 py-3.5 transition-colors hover:bg-secondary/50 lg:items-center lg:gap-4",
                    cols,
                  )}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="hidden shrink-0 text-xs font-medium text-muted-foreground sm:block">
                      {t.id}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenId(t.id);
                      }}
                      className={cn(
                        "min-w-0 truncate text-left text-sm font-semibold hover:underline",
                        t.status === "Completed" &&
                          "text-muted-foreground line-through",
                      )}
                    >
                      {t.title}
                    </button>
                  </div>
                  <Link
                    to={`/projects/${p.id}`}
                    onClick={(e) => e.stopPropagation()}
                    className="flex min-w-0 items-center gap-2 text-sm hover:underline"
                  >
                    <span
                      className={cn("h-2.5 w-2.5 shrink-0 rounded-sm", p.dot)}
                      aria-hidden
                    />
                    <span className="truncate">{p.name}</span>
                  </Link>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 lg:contents">
                    <StatusMenu task={t} onStatus={updateStatus} />
                    <PriorityChip priority={t.priority} />
                    <DueLabel task={t} />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <TaskPanel
        task={openTask}
        onClose={() => setOpenId(null)}
        onStatus={updateStatus}
      />
    </div>
  );
}
