import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Archive,
  CalendarDays,
  ChevronRight,
  Columns3,
  List,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  SearchX,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useNewTask } from "@/components/app/AppLayout";
import {
  AvatarStack,
  OverdueTag,
  PersonAvatar,
  ProjectStatusChip,
  StatusChip,
} from "@/components/app/primitives";
import {
  TaskBoard,
  TaskCalendar,
  TaskList,
  TaskPanel,
} from "@/components/app/task-views";
import {
  PRIORITIES,
  TASK_STATUSES,
  formatDate,
  getProject,
  haulrTasks,
  isOverdue,
  people,
  recentActivity,
  relativeDue,
  type TaskStatus,
} from "@/lib/mock-data";

type View = "list" | "board" | "calendar";

const views: { id: View; label: string; icon: typeof List }[] = [
  { id: "list", label: "List", icon: List },
  { id: "board", label: "Board", icon: Columns3 },
  { id: "calendar", label: "Calendar", icon: CalendarDays },
];

const tabTrigger =
  "rounded-none border-b-2 border-transparent px-1 pb-3 pt-1 text-sm font-semibold text-muted-foreground shadow-none data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none";

export default function ProjectDetail() {
  const { projectId } = useParams();
  const project = getProject(projectId);
  const openNewTask = useNewTask();

  const [tasks, setTasks] = useState(haulrTasks);
  const [openId, setOpenId] = useState<string | null>(null);
  const [view, setView] = useState<View>("list");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [priority, setPriority] = useState("all");
  const [assignee, setAssignee] = useState("all");
  const [archiveOpen, setArchiveOpen] = useState(false);

  const filtered = useMemo(
    () =>
      tasks.filter(
        (t) =>
          t.title.toLowerCase().includes(query.toLowerCase()) &&
          (status === "all" || t.status === status) &&
          (priority === "all" || t.priority === priority) &&
          (assignee === "all" ||
            (assignee === "none" ? !t.assignee : t.assignee === assignee)),
      ),
    [tasks, query, status, priority, assignee],
  );

  const updateStatus = (id: string, next: TaskStatus) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status: next } : t)));
    toast.success(`Status updated to ${next}`);
  };

  const clearFilters = () => {
    setQuery("");
    setStatus("all");
    setPriority("all");
    setAssignee("all");
  };

  const done = tasks.filter((t) => t.status === "Completed").length;
  const progress =
    project.id === "haulr"
      ? tasks.length
        ? Math.round((done / tasks.length) * 100)
        : 0
      : project.progress;
  const overdue = tasks.filter(isOverdue);
  const manager = people[project.manager];
  const openTask = tasks.find((t) => t.id === openId) ?? null;
  const viewProps = {
    tasks: filtered,
    onOpen: setOpenId,
    onStatus: updateStatus,
    onAdd: openNewTask,
  };

  return (
    <div className="space-y-6">
      <nav aria-label="Breadcrumb">
        <ol className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <li>
            <Link to="/projects" className="hover:text-foreground hover:underline">
              Projects
            </Link>
          </li>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden />
          <li aria-current="page" className="font-medium text-foreground">
            {project.name}
          </li>
        </ol>
      </nav>

      <header className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 max-w-2xl">
            <div className="flex flex-wrap items-center gap-3">
              <span className={cn("h-4 w-4 rounded", project.dot)} aria-hidden />
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                {project.name}
              </h1>
              <ProjectStatusChip status={project.status} />
            </div>
            <p className="mt-3 text-muted-foreground">{project.description}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" className="gap-1.5">
              <Pencil className="h-4 w-4" />
              Edit
            </Button>
            <Button variant="outline" className="hidden gap-1.5 sm:inline-flex">
              <UserPlus className="h-4 w-4" />
              Members
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" aria-label="More actions">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onSelect={() => setArchiveOpen(true)}
                >
                  <Archive className="mr-2 h-4 w-4" />
                  Archive project
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-border pt-5 md:grid-cols-4">
          <div>
            <dt className="text-xs font-medium text-muted-foreground">
              Project manager
            </dt>
            <dd className="mt-1.5 flex items-center gap-2 text-sm font-semibold">
              <PersonAvatar id={manager.id} />
              {manager.name}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-muted-foreground">Team</dt>
            <dd className="mt-1.5">
              <AvatarStack ids={project.members} max={5} />
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-muted-foreground">
              Deadline
            </dt>
            <dd className="mt-1.5 text-sm font-semibold">
              {formatDate(project.deadline)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-muted-foreground">
              Progress
            </dt>
            <dd className="mt-2 flex items-center gap-3">
              <Progress
                value={progress}
                className="h-2"
                aria-label="Project progress"
              />
              <span className="text-sm font-semibold">{progress}%</span>
            </dd>
          </div>
        </dl>
      </header>

      <Tabs defaultValue="tasks">
        <TabsList className="h-auto w-full justify-start gap-6 rounded-none border-b border-border bg-transparent p-0">
          <TabsTrigger value="overview" className={tabTrigger}>
            Overview
          </TabsTrigger>
          <TabsTrigger value="tasks" className={tabTrigger}>
            Tasks
            <span className="ml-2 rounded-full bg-secondary px-2 py-0.5 text-xs">
              {tasks.length}
            </span>
          </TabsTrigger>
          <TabsTrigger value="activity" className={tabTrigger}>
            Activity
          </TabsTrigger>
        </TabsList>

        <TabsContent value="tasks" className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">Tasks</h2>
              <p className="text-sm text-muted-foreground">
                One set of tasks, three ways to look at it.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div
                role="group"
                aria-label="Task view"
                className="inline-flex rounded-xl bg-secondary p-1"
              >
                {views.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    aria-pressed={view === id}
                    onClick={() => setView(id)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                      view === id
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <Icon className="h-4 w-4" aria-hidden />
                    <span className="hidden sm:inline">{label}</span>
                    <span className="sr-only sm:hidden">{label}</span>
                  </button>
                ))}
              </div>
              <Button onClick={openNewTask} className="gap-1.5">
                <Plus className="h-4 w-4" />
                Add task
              </Button>
            </div>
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
                aria-label="Search tasks"
                placeholder="Search tasks"
                className="h-10 bg-card pl-9"
              />
            </div>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="h-10 w-[calc(50%-4px)] bg-card sm:w-[150px]" aria-label="Filter by status">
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
              <SelectTrigger className="h-10 w-[calc(50%-4px)] bg-card sm:w-[150px]" aria-label="Filter by priority">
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
            <Select value={assignee} onValueChange={setAssignee}>
              <SelectTrigger className="h-10 w-full bg-card sm:w-[170px]" aria-label="Filter by assignee">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All assignees</SelectItem>
                <SelectItem value="none">Unassigned</SelectItem>
                {Object.values(people).map((p) => (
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
                <SearchX className="h-5 w-5" aria-hidden />
              </span>
              <h3 className="mt-4 font-semibold">No tasks match your filters</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Try a different search, or clear the filters to see everything.
              </p>
              <Button variant="outline" className="mt-5" onClick={clearFilters}>
                Clear filters
              </Button>
            </div>
          ) : view === "list" ? (
            <TaskList {...viewProps} />
          ) : view === "board" ? (
            <TaskBoard {...viewProps} />
          ) : (
            <TaskCalendar {...viewProps} />
          )}
        </TabsContent>

        <TabsContent value="overview" className="mt-6">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  ["Start date", formatDate(project.start)],
                  ["Deadline", formatDate(project.deadline)],
                  ["Tasks done", `${done} of ${tasks.length}`],
                ].map(([k, v]) => (
                  <div
                    key={k}
                    className="rounded-2xl border border-border bg-card p-5 shadow-sm"
                  >
                    <p className="text-sm text-muted-foreground">{k}</p>
                    <p className="mt-1 text-xl font-bold">{v}</p>
                  </div>
                ))}
              </div>

              <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                <h3 className="text-lg font-semibold">Overdue tasks</h3>
                {overdue.length === 0 ? (
                  <p className="mt-2 text-sm text-muted-foreground">
                    Nothing is overdue. Nice work.
                  </p>
                ) : (
                  <ul className="mt-3 divide-y divide-border">
                    {overdue.map((t) => (
                      <li key={t.id}>
                        <button
                          onClick={() => setOpenId(t.id)}
                          className="flex w-full flex-wrap items-center gap-3 py-3 text-left"
                        >
                          <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                            {t.title}
                          </span>
                          <StatusChip status={t.status} />
                          <OverdueTag label={relativeDue(t.due)} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                <h3 className="text-lg font-semibold">Recently updated</h3>
                <ul className="mt-3 divide-y divide-border">
                  {tasks.slice(0, 4).map((t) => (
                    <li key={t.id}>
                      <button
                        onClick={() => setOpenId(t.id)}
                        className="flex w-full flex-wrap items-center gap-3 py-3 text-left"
                      >
                        <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                          {t.title}
                        </span>
                        <StatusChip status={t.status} />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <section className="h-fit rounded-2xl border border-border bg-card p-5 shadow-sm">
              <h3 className="text-lg font-semibold">Members</h3>
              <ul className="mt-4 space-y-3.5">
                {project.members.map((m) => (
                  <li key={m} className="flex items-center gap-3">
                    <PersonAvatar id={m} size="md" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        {people[m].name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {m === project.manager
                          ? "Project manager"
                          : people[m].role}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </TabsContent>

        <TabsContent value="activity" className="mt-6">
          <section className="max-w-2xl rounded-2xl border border-border bg-card p-5 shadow-sm">
            <ul className="space-y-5">
              {recentActivity.map((a, i) => (
                <li key={i} className="flex gap-3">
                  <PersonAvatar id={a.who} size="md" />
                  <div className="text-sm">
                    <p className="leading-snug">
                      <span className="font-semibold">{people[a.who].name}</span>{" "}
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
        </TabsContent>
      </Tabs>

      <TaskPanel
        task={openTask}
        onClose={() => setOpenId(null)}
        onStatus={updateStatus}
      />

      <AlertDialog open={archiveOpen} onOpenChange={setArchiveOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Archive {project.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              The project and its tasks will be hidden from everyone's lists.
              You can restore it later from Administration.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => toast.success("Project archived")}
            >
              Archive project
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
