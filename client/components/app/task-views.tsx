import {
  AlertCircle,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  ListChecks,
  Paperclip,
  Plus,
  Send,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  OverdueTag,
  PersonAvatar,
  PriorityChip,
  StatusChip,
} from "@/components/app/primitives";
import {
  PRIORITIES,
  TASK_STATUSES,
  TODAY,
  formatDate,
  getProject,
  isOverdue,
  people,
  relativeDue,
  type Task,
  type TaskStatus,
} from "@/lib/mock-data";

export interface TaskViewProps {
  tasks: Task[];
  onOpen: (id: string) => void;
  onStatus: (id: string, status: TaskStatus) => void;
  onAdd: () => void;
}

function DueLabel({ task }: { task: Task }) {
  if (isOverdue(task)) return <OverdueTag label={relativeDue(task.due)} />;
  if (!task.due)
    return <span className="text-xs text-muted-foreground">No date</span>;
  return (
    <span
      className={cn(
        "whitespace-nowrap text-xs font-medium",
        task.due === TODAY ? "text-foreground" : "text-muted-foreground",
      )}
    >
      {task.status === "Completed" ? formatDate(task.due) : relativeDue(task.due)}
    </span>
  );
}

function SubtaskCount({ task }: { task: Task }) {
  if (task.subtasks.length === 0) return null;
  const done = task.subtasks.filter((s) => s.done).length;
  return (
    <span
      className="inline-flex items-center gap-1 text-xs text-muted-foreground"
      title="Subtasks completed"
    >
      <ListChecks className="h-3.5 w-3.5" aria-hidden />
      {done}/{task.subtasks.length}
    </span>
  );
}

function StatusMenu({
  task,
  onStatus,
}: Pick<TaskViewProps, "onStatus"> & { task: Task }) {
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

export function TaskList({ tasks, onOpen, onStatus }: TaskViewProps) {
  const cols = "lg:grid lg:grid-cols-[minmax(0,1fr)_170px_150px_96px_120px]";
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div
        className={cn(
          "hidden items-center gap-4 border-b border-border bg-secondary/50 px-5 py-2.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground",
          cols,
        )}
      >
        <span>Task</span>
        <span>Assignee</span>
        <span>Status</span>
        <span>Priority</span>
        <span>Due</span>
      </div>
      <ul className="divide-y divide-border">
        {tasks.map((t) => (
          <li
            key={t.id}
            onClick={() => onOpen(t.id)}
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
                  onOpen(t.id);
                }}
                className={cn(
                  "min-w-0 truncate text-left text-sm font-semibold hover:underline",
                  t.status === "Completed" && "text-muted-foreground line-through",
                )}
              >
                {t.title}
              </button>
              <SubtaskCount task={t} />
            </div>
            <div className="flex items-center gap-2 text-sm">
              {t.assignee ? (
                <>
                  <PersonAvatar id={t.assignee} />
                  <span className="truncate">{people[t.assignee].name}</span>
                </>
              ) : (
                <span className="text-muted-foreground">Unassigned</span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 lg:contents">
              <StatusMenu task={t} onStatus={onStatus} />
              <PriorityChip priority={t.priority} />
              <DueLabel task={t} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

const columnDot: Record<TaskStatus, string> = {
  "To Do": "bg-slate-400",
  "In Progress": "bg-sky-500",
  "In Review": "bg-violet-500",
  Completed: "bg-emerald-500",
  Blocked: "bg-red-500",
};

export function TaskBoard({ tasks, onOpen, onAdd }: TaskViewProps) {
  return (
    <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
      <div className="flex min-w-max gap-4">
        {TASK_STATUSES.map((status) => {
          const col = tasks.filter((t) => t.status === status);
          return (
            <section
              key={status}
              aria-label={status}
              className="w-[280px] shrink-0 rounded-2xl bg-secondary/60 p-2.5"
            >
              <header className="flex items-center gap-2 px-2 pb-2.5 pt-1">
                <span
                  className={cn("h-2 w-2 rounded-full", columnDot[status])}
                  aria-hidden
                />
                <h3 className="text-sm font-semibold">{status}</h3>
                <span className="rounded-full bg-card px-2 py-0.5 text-xs font-medium text-muted-foreground">
                  {col.length}
                </span>
                <button
                  onClick={onAdd}
                  className="ml-auto rounded-md p-1 text-muted-foreground hover:bg-card hover:text-foreground"
                  aria-label={`Add task to ${status}`}
                >
                  <Plus className="h-4 w-4" />
                </button>
              </header>
              <ul className="space-y-2.5">
                {col.map((t) => (
                  <li key={t.id}>
                    <button
                      onClick={() => onOpen(t.id)}
                      className="w-full rounded-xl border border-border bg-card p-3.5 text-left shadow-sm transition-shadow hover:shadow-md"
                    >
                      <p
                        className={cn(
                          "text-sm font-semibold leading-snug",
                          t.status === "Completed" &&
                            "text-muted-foreground line-through",
                        )}
                      >
                        {t.title}
                      </p>
                      <div className="mt-3 flex items-center justify-between">
                        <PriorityChip priority={t.priority} />
                        <SubtaskCount task={t} />
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                        <DueLabel task={t} />
                        {t.assignee ? (
                          <PersonAvatar id={t.assignee} />
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            Unassigned
                          </span>
                        )}
                      </div>
                    </button>
                  </li>
                ))}
                {col.length === 0 && (
                  <li className="rounded-xl border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">
                    Nothing here yet
                  </li>
                )}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

const iso = (d: Date) => d.toISOString().slice(0, 10);

export function TaskCalendar({ tasks, onOpen }: TaskViewProps) {
  const first = new Date(Date.UTC(2026, 11, 1));
  const gridStart = new Date(first);
  gridStart.setUTCDate(1 - first.getUTCDay());
  const cells = Array.from({ length: 35 }, (_, i) => {
    const d = new Date(gridStart);
    d.setUTCDate(gridStart.getUTCDate() + i);
    return d;
  });
  const dow = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="flex items-center justify-between border-b border-border px-5 py-3">
        <h3 className="text-base font-semibold">December 2026</h3>
        <div className="flex items-center gap-1">
          <Button variant="outline" size="sm" className="mr-1 h-8">
            Today
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Previous month">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Next month">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <div className="min-w-[760px]">
          <div className="grid grid-cols-7 border-b border-border bg-secondary/50">
            {dow.map((d) => (
              <div
                key={d}
                className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground"
              >
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {cells.map((d, i) => {
              const key = iso(d);
              const inMonth = d.getUTCMonth() === 11;
              const items = tasks.filter((t) => t.due === key);
              return (
                <div
                  key={key}
                  className={cn(
                    "min-h-[112px] border-b border-r border-border p-1.5",
                    i % 7 === 6 && "border-r-0",
                    i >= 28 && "border-b-0",
                    !inMonth && "bg-secondary/30",
                  )}
                >
                  <span
                    className={cn(
                      "mb-1 inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1 text-xs font-semibold",
                      key === TODAY
                        ? "bg-primary text-primary-foreground"
                        : inMonth
                          ? "text-foreground"
                          : "text-muted-foreground/60",
                    )}
                  >
                    {d.getUTCDate()}
                  </span>
                  <ul className="space-y-1">
                    {items.slice(0, 2).map((t) => {
                      const overdue = isOverdue(t);
                      return (
                        <li key={t.id}>
                          <button
                            onClick={() => onOpen(t.id)}
                            className={cn(
                              "flex w-full items-center gap-1 truncate rounded-md px-1.5 py-1 text-left text-xs font-medium",
                              overdue
                                ? "bg-red-50 text-red-800"
                                : t.status === "Completed"
                                  ? "bg-emerald-50 text-emerald-800 line-through"
                                  : "bg-accent text-accent-foreground",
                            )}
                          >
                            {overdue && (
                              <AlertCircle className="h-3 w-3 shrink-0" aria-label="Overdue" />
                            )}
                            {t.status === "Completed" && (
                              <Check className="h-3 w-3 shrink-0" aria-label="Completed" />
                            )}
                            <span className="truncate">{t.title}</span>
                          </button>
                        </li>
                      );
                    })}
                    {items.length > 2 && (
                      <li className="px-1.5 text-xs text-muted-foreground">
                        +{items.length - 2} more
                      </li>
                    )}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 py-2 sm:grid sm:grid-cols-[110px_minmax(0,1fr)]">
      <span className="w-24 shrink-0 text-sm text-muted-foreground sm:w-auto">
        {label}
      </span>
      <div className="min-w-0 flex-1 text-sm">{children}</div>
    </div>
  );
}

const ghostTrigger =
  "h-9 w-full max-w-[220px] border-transparent bg-transparent px-2 shadow-none hover:bg-secondary";

const comments = [
  {
    who: "alex",
    time: "12 min ago",
    text: "@Ren the carrier API doesn't expose proof-of-delivery photos yet. Can we scope that out of v1?",
  },
  {
    who: "maya",
    time: "Yesterday, 16:40",
    text: "Spec looks good overall. Let's agree scope on Thursday so Priya can start on the tracking page.",
  },
];

const history = [
  { who: "ren", text: "changed status from To Do to In Progress", time: "Mon, 09:12" },
  { who: "maya", text: "changed the due date to Dec 3", time: "Fri, 17:03" },
  { who: "maya", text: "assigned this task to Ren Suzuki", time: "Fri, 16:58" },
  { who: "maya", text: "created this task", time: "Nov 27" },
];

export function TaskPanel({
  task,
  onClose,
  onStatus,
}: {
  task: Task | null;
  onClose: () => void;
  onStatus: (id: string, status: TaskStatus) => void;
}) {
  return (
    <Sheet open={!!task} onOpenChange={(o) => !o && onClose()}>
      <SheetContent
        className="w-full overflow-y-auto border-l border-border p-0 sm:max-w-[540px]"
        aria-describedby={undefined}
      >
        {task && (
          <div key={task.id}>
            <SheetTitle className="sr-only">{task.title}</SheetTitle>
            <div className="border-b border-border px-6 pb-5 pt-5">
              <p className="pr-8 text-xs font-medium text-muted-foreground">
                {getProject(task.project).name}{" "}
                <span aria-hidden>/</span> {task.id}
              </p>
              <Input
                aria-label="Task title"
                defaultValue={task.title}
                className="-ml-3 mt-2 h-auto border-transparent px-3 py-1.5 text-xl font-bold shadow-none hover:bg-secondary focus-visible:bg-card md:text-xl"
              />
              {isOverdue(task) && (
                <div className="mt-3">
                  <OverdueTag label={`Overdue · ${relativeDue(task.due)}`} />
                </div>
              )}
            </div>

            <div className="space-y-6 px-6 py-5">
              <div className="divide-y divide-border/60">
                <Field label="Status">
                  <Select
                    value={task.status}
                    onValueChange={(v) => onStatus(task.id, v as TaskStatus)}
                  >
                    <SelectTrigger className={ghostTrigger}>
                      <StatusChip status={task.status} />
                    </SelectTrigger>
                    <SelectContent>
                      {TASK_STATUSES.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Priority">
                  <Select defaultValue={task.priority}>
                    <SelectTrigger className={ghostTrigger}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PRIORITIES.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Assignee">
                  <Select defaultValue={task.assignee ?? "none"}>
                    <SelectTrigger className={ghostTrigger}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Unassigned</SelectItem>
                      {Object.values(people).map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Dates">
                  <span className="inline-flex items-center gap-2 px-2">
                    <CalendarDays
                      className="h-4 w-4 text-muted-foreground"
                      aria-hidden
                    />
                    {task.start ? formatDate(task.start) : "No start"}
                    <span aria-hidden>→</span>
                    {task.due ? formatDate(task.due) : "No due date"}
                  </span>
                </Field>
              </div>

              <div>
                <h3 className="mb-2 text-sm font-semibold">Description</h3>
                <p className="rounded-lg text-sm leading-relaxed text-foreground/90">
                  {task.description}
                </p>
              </div>

              {task.subtasks.length > 0 && (
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-sm font-semibold">Subtasks</h3>
                    <span className="text-xs text-muted-foreground">
                      {task.subtasks.filter((s) => s.done).length} of{" "}
                      {task.subtasks.length} done
                    </span>
                  </div>
                  <ul className="space-y-1">
                    {task.subtasks.map((s, i) => (
                      <li
                        key={s.title}
                        className="flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-secondary"
                      >
                        <Checkbox
                          id={`st-${task.id}-${i}`}
                          defaultChecked={s.done}
                        />
                        <label
                          htmlFor={`st-${task.id}-${i}`}
                          className="flex-1 cursor-pointer text-sm"
                        >
                          {s.title}
                        </label>
                      </li>
                    ))}
                  </ul>
                  <button className="mt-1 inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-primary hover:bg-accent">
                    <Plus className="h-4 w-4" />
                    Add subtask
                  </button>
                </div>
              )}

              <div>
                <h3 className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
                  <Paperclip className="h-4 w-4" aria-hidden />
                  Attachments
                </h3>
                {task.attachments.length > 0 ? (
                  <ul className="space-y-2">
                    {task.attachments.map((a) => (
                      <li
                        key={a.name}
                        className="flex items-center gap-3 rounded-xl border border-border px-3 py-2.5"
                      >
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary">
                          <FileText className="h-4 w-4" aria-hidden />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">
                            {a.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {a.type} · {a.size}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Download ${a.name}`}
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No files yet. Drop a file here or add a link.
                  </p>
                )}
              </div>

              <Tabs defaultValue="comments">
                <TabsList className="h-auto w-full justify-start gap-4 rounded-none border-b border-border bg-transparent p-0">
                  {[
                    ["comments", `Comments (${comments.length})`],
                    ["activity", "Activity"],
                  ].map(([v, l]) => (
                    <TabsTrigger
                      key={v}
                      value={v}
                      className="rounded-none border-b-2 border-transparent px-1 pb-2.5 pt-1 text-sm font-semibold text-muted-foreground shadow-none data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none"
                    >
                      {l}
                    </TabsTrigger>
                  ))}
                </TabsList>

                <TabsContent value="comments" className="mt-5 space-y-5">
                  <ul className="space-y-5">
                    {comments.map((c) => (
                      <li key={c.time} className="flex gap-3">
                        <PersonAvatar id={c.who} size="md" />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm">
                            <span className="font-semibold">
                              {people[c.who].name}
                            </span>{" "}
                            <span className="text-xs text-muted-foreground">
                              {c.time}
                            </span>
                          </p>
                          <p className="mt-1 rounded-xl rounded-tl-sm bg-secondary px-3.5 py-2.5 text-sm leading-relaxed">
                            {c.text}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <div className="flex gap-3">
                    <PersonAvatar id="ren" size="md" />
                    <div className="min-w-0 flex-1 rounded-xl border border-input bg-card p-2 focus-within:ring-2 focus-within:ring-ring/40">
                      <Textarea
                        aria-label="Write a comment"
                        rows={2}
                        placeholder="Write a comment. Use @ to mention a teammate."
                        className="resize-none border-0 p-1.5 shadow-none focus-visible:ring-0"
                      />
                      <div className="flex items-center justify-between pt-1">
                        <span className="px-1.5 text-xs text-muted-foreground">
                          @ to mention
                        </span>
                        <Button
                          size="sm"
                          className="gap-1.5"
                          onClick={() => toast.success("Comment posted")}
                        >
                          <Send className="h-3.5 w-3.5" />
                          Comment
                        </Button>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="activity" className="mt-5">
                  <ol className="relative space-y-5 border-l border-border pl-5">
                    {history.map((h) => (
                      <li key={h.time} className="relative text-sm">
                        <span
                          className="absolute -left-[25px] top-1.5 h-2 w-2 rounded-full bg-border ring-4 ring-background"
                          aria-hidden
                        />
                        <span className="font-semibold">
                          {people[h.who].name}
                        </span>{" "}
                        <span className="text-muted-foreground">{h.text}</span>
                        <p className="text-xs text-muted-foreground">
                          {h.time}
                        </p>
                      </li>
                    ))}
                  </ol>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
