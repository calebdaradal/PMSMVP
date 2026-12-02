import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CircleCheckBig,
  FolderKanban,
  ListChecks,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useNewTask } from "@/components/app/AppLayout";
import {
  AvatarStack,
  OverdueTag,
  PersonAvatar,
  PriorityChip,
  ProjectStatusChip,
  StatusChip,
} from "@/components/app/primitives";
import {
  formatDate,
  getProject,
  isOverdue,
  myTasks,
  projects,
  recentActivity,
  relativeDue,
} from "@/lib/mock-data";

const summary = [
  {
    label: "Open tasks",
    value: 12,
    hint: "Across 3 projects",
    icon: ListChecks,
    tone: "bg-accent text-accent-foreground",
  },
  {
    label: "Due today",
    value: 2,
    hint: "Finish these first",
    icon: CalendarClock,
    tone: "bg-sky-50 text-sky-800",
  },
  {
    label: "Overdue",
    value: 1,
    hint: "Needs your attention",
    icon: AlertTriangle,
    tone: "bg-red-50 text-red-800",
  },
  {
    label: "Active projects",
    value: 3,
    hint: "2 on track",
    icon: FolderKanban,
    tone: "bg-amber-50 text-amber-900",
  },
];

export default function Dashboard() {
  const openNewTask = useNewTask();
  const upcoming = [...myTasks]
    .filter((t) => !isOverdue(t))
    .sort((a, b) => a.due.localeCompare(b.due))
    .slice(0, 4);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-muted-foreground">
            Wednesday, 2 December
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
            Good morning, Ren
          </h1>
          <p className="mt-1.5 text-muted-foreground">
            Here is your work at a glance.
          </p>
        </div>
        <Button onClick={openNewTask} className="gap-1.5">
          <Plus className="h-4 w-4" />
          New task
        </Button>
      </div>

      <section
        aria-label="Summary"
        className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
      >
        {summary.map(({ label, value, hint, icon: Icon, tone }) => (
          <div
            key={label}
            className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted-foreground">
                {label}
              </p>
              <span
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-lg",
                  tone,
                )}
              >
                <Icon className="h-4 w-4" aria-hidden />
              </span>
            </div>
            <p className="mt-3 text-4xl font-bold tracking-tight">{value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-border bg-card shadow-sm">
            <div className="flex items-center justify-between px-5 pb-3 pt-5">
              <h2 className="text-lg font-semibold">My tasks</h2>
              <Link
                to="/my-tasks"
                className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                View all
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <ul className="divide-y divide-border">
              {myTasks.map((t) => {
                const p = getProject(t.project);
                const overdue = isOverdue(t);
                return (
                  <li key={t.id}>
                    <Link
                      to={`/projects/${t.project}`}
                      className="flex flex-col gap-2 px-5 py-3.5 transition-colors hover:bg-secondary/60 sm:flex-row sm:items-center sm:gap-4"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">
                          {t.title}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                          <span
                            className={cn("h-2 w-2 rounded-sm", p.dot)}
                            aria-hidden
                          />
                          {p.name}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:flex-nowrap">
                        <StatusChip status={t.status} />
                        <PriorityChip
                          priority={t.priority}
                          className="sm:w-16"
                        />
                        <span className="flex min-w-[96px] items-center gap-1.5 text-xs sm:justify-end">
                          {overdue ? (
                            <OverdueTag label={relativeDue(t.due)} />
                          ) : (
                            <span
                              className={cn(
                                "font-medium",
                                relativeDue(t.due) === "Today"
                                  ? "text-foreground"
                                  : "text-muted-foreground",
                              )}
                            >
                              {relativeDue(t.due)}
                            </span>
                          )}
                        </span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          <section>
            <div className="mb-3 flex items-end justify-between">
              <div>
                <h2 className="text-lg font-semibold">Your projects</h2>
                <p className="text-sm text-muted-foreground">
                  Health and overdue work at a glance.
                </p>
              </div>
              <Link
                to="/projects"
                className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                All projects
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {projects.slice(0, 2).map((p) => (
                  <Link
                    key={p.id}
                    to={`/projects/${p.id}`}
                    className="group rounded-2xl border border-border bg-card p-5 shadow-sm transition-shadow hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={cn("h-3 w-3 rounded", p.dot)}
                          aria-hidden
                        />
                        <h3 className="font-semibold">{p.name}</h3>
                      </div>
                      <ProjectStatusChip status={p.status} />
                    </div>
                    <div className="mt-5">
                      <div className="mb-1.5 flex justify-between text-xs">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="font-semibold">{p.progress}%</span>
                      </div>
                      <Progress
                        value={p.progress}
                        className="h-1.5"
                        aria-label={`${p.name} progress`}
                      />
                    </div>
                    <div className="mt-5 flex items-center justify-between">
                      <AvatarStack ids={p.members} max={4} />
                      <div className="text-right text-xs text-muted-foreground">
                        {p.overdueTasks > 0 ? (
                          <OverdueTag
                            label={`${p.overdueTasks} overdue`}
                          />
                        ) : (
                          <span className="inline-flex items-center gap-1">
                            <CircleCheckBig className="h-3.5 w-3.5 text-emerald-700" />
                            On track
                          </span>
                        )}
                        <p className="mt-1">Due {formatDate(p.deadline)}</p>
                      </div>
                    </div>
                  </Link>
                ))}
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <h2 className="text-lg font-semibold">Upcoming deadlines</h2>
            <ol className="mt-4 space-y-4">
              {upcoming.map((t) => {
                const [, m, d] = t.due.split("-");
                const month = formatDate(t.due).split(" ")[0];
                return (
                  <li key={t.id} className="flex items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-secondary leading-none">
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                        {month}
                      </span>
                      <span className="mt-0.5 text-base font-bold">
                        {Number(d)}
                      </span>
                      <span className="sr-only">{m}</span>
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{t.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {getProject(t.project).name} · {relativeDue(t.due)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>

          <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <h2 className="text-lg font-semibold">Recent activity</h2>
            <ul className="mt-4 space-y-4">
              {recentActivity.map((a, i) => (
                <li key={i} className="flex gap-3">
                  <PersonAvatar id={a.who} size="md" />
                  <div className="min-w-0 text-sm">
                    <p className="leading-snug">
                      <span className="font-semibold">
                        {a.who === "ren" ? "You" : a.who[0].toUpperCase() + a.who.slice(1)}
                      </span>{" "}
                      <span className="text-muted-foreground">{a.text}</span>{" "}
                      <span className="font-medium">{a.target}</span>
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {a.time}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
