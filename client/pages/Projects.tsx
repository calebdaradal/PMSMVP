import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CalendarDays, FolderPlus, Plus, Search, SearchX } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AvatarStack,
  OverdueTag,
  PersonAvatar,
  ProjectStatusChip,
} from "@/components/app/primitives";
import {
  formatDate,
  people,
  projects,
  type Project,
  type ProjectStatus,
} from "@/lib/mock-data";

const STATUSES: ProjectStatus[] = ["Planning", "Active", "On Hold", "Completed"];
const DOTS = [
  "bg-teal-600",
  "bg-amber-500",
  "bg-sky-500",
  "bg-rose-500",
  "bg-violet-500",
  "bg-emerald-500",
];
/** Lower number = more recently updated (mock ordering). */
const recency: Record<string, number> = {
  haulr: 0,
  "website-relaunch": 1,
  "billing-migration": 2,
  "onboarding-revamp": 3,
};
const managers = Object.values(people).filter(
  (p) => p.role === "Project Manager" || p.role === "Admin",
);

function ProjectCard({ project }: { project: Project }) {
  const manager = people[project.manager];
  return (
    <li>
      <Link
        to={`/projects/${project.id}`}
        className="group flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-sm transition-shadow hover:shadow-md"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className={cn("h-3.5 w-3.5 shrink-0 rounded", project.dot)}
              aria-hidden
            />
            <h2 className="truncate text-lg font-semibold group-hover:underline">
              {project.name}
            </h2>
          </div>
          <ProjectStatusChip status={project.status} />
        </div>

        <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">
          {project.description}
        </p>

        <div className="mt-5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-muted-foreground">Progress</span>
            <span className="font-semibold">{project.progress}%</span>
          </div>
          <Progress
            value={project.progress}
            className="mt-1.5 h-2"
            aria-label={`${project.name} progress`}
          />
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-border pt-4 text-sm">
          <div>
            <dt className="text-xs font-medium text-muted-foreground">
              Project manager
            </dt>
            <dd className="mt-1.5 flex items-center gap-2 font-medium">
              <PersonAvatar id={manager.id} />
              <span className="truncate">{manager.name}</span>
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-muted-foreground">Team</dt>
            <dd className="mt-1.5">
              <AvatarStack ids={project.members} max={4} />
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-muted-foreground">Start</dt>
            <dd className="mt-1 font-medium">{formatDate(project.start)}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-muted-foreground">
              Deadline
            </dt>
            <dd className="mt-1 flex flex-wrap items-center gap-1.5 font-medium">
              <CalendarDays
                className="h-3.5 w-3.5 text-muted-foreground"
                aria-hidden
              />
              {formatDate(project.deadline)}
            </dd>
          </div>
        </dl>

        {project.overdueTasks > 0 && (
          <div className="mt-4">
            <OverdueTag
              label={`${project.overdueTasks} overdue task${project.overdueTasks > 1 ? "s" : ""}`}
            />
          </div>
        )}
      </Link>
    </li>
  );
}

function CardSkeleton() {
  return (
    <li className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
      <Skeleton className="mt-4 h-4 w-full" />
      <Skeleton className="mt-2 h-4 w-2/3" />
      <Skeleton className="mt-6 h-2 w-full" />
      <div className="mt-6 grid grid-cols-2 gap-4 border-t border-border pt-4">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
      </div>
    </li>
  );
}

function CreateProjectDialog({
  open,
  onOpenChange,
  onCreate,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onCreate: (p: Project) => void;
}) {
  const [name, setName] = useState("");
  const [manager, setManager] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<ProjectStatus>("Planning");
  const [start, setStart] = useState("");
  const [deadline, setDeadline] = useState("");
  const [members, setMembers] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open) {
      setName("");
      setManager("");
      setDescription("");
      setStatus("Planning");
      setStart("");
      setDeadline("");
      setMembers([]);
      setSubmitted(false);
    }
  }, [open]);

  const nameError = submitted && !name.trim();
  const managerError = submitted && !manager;
  const dateError = !!start && !!deadline && deadline < start;

  const toggleMember = (id: string, checked: boolean) =>
    setMembers((prev) =>
      checked ? [...prev, id] : prev.filter((m) => m !== id),
    );

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (!name.trim() || !manager || dateError) return;
    const trimmed = name.trim();
    onCreate({
      id:
        trimmed
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") || `project-${Date.now()}`,
      name: trimmed,
      description: description.trim() || "No description yet.",
      status,
      manager,
      members: Array.from(new Set([manager, ...members])),
      progress: 0,
      start: start || "2026-12-02",
      deadline: deadline || "2027-03-31",
      openTasks: 0,
      overdueTasks: 0,
      dot: DOTS[projects.length % DOTS.length],
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle className="text-xl">Create project</DialogTitle>
          <DialogDescription>
            Only a name and a project manager are required. You can add the rest
            later.
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-4" onSubmit={submit} noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="np-name">
              Project name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="np-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Customer Portal"
              aria-invalid={nameError}
              aria-describedby={nameError ? "np-name-err" : undefined}
              className={cn(nameError && "border-destructive")}
            />
            {nameError && (
              <p id="np-name-err" className="text-sm text-destructive">
                Give the project a name.
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>
                Project manager <span className="text-destructive">*</span>
              </Label>
              <Select value={manager} onValueChange={setManager}>
                <SelectTrigger
                  aria-label="Project manager"
                  aria-invalid={managerError}
                  className={cn(managerError && "border-destructive")}
                >
                  <SelectValue placeholder="Choose a manager" />
                </SelectTrigger>
                <SelectContent>
                  {managers.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {managerError && (
                <p className="text-sm text-destructive">
                  Choose who will manage this project.
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select
                value={status}
                onValueChange={(v) => setStatus(v as ProjectStatus)}
              >
                <SelectTrigger aria-label="Status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="np-start">Start date</Label>
              <Input
                id="np-start"
                type="date"
                value={start}
                onChange={(e) => setStart(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="np-deadline">Deadline</Label>
              <Input
                id="np-deadline"
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                aria-invalid={dateError}
                className={cn(dateError && "border-destructive")}
              />
              {dateError && (
                <p className="text-sm text-destructive">
                  The deadline can't be before the start date.
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="np-desc">Description</Label>
            <Textarea
              id="np-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this project for?"
            />
          </div>

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Members</legend>
            <div className="grid gap-1 rounded-xl border border-border p-2 sm:grid-cols-2">
              {Object.values(people).map((p) => (
                <label
                  key={p.id}
                  htmlFor={`np-m-${p.id}`}
                  className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm hover:bg-secondary/60"
                >
                  <Checkbox
                    id={`np-m-${p.id}`}
                    checked={members.includes(p.id) || manager === p.id}
                    disabled={manager === p.id}
                    onCheckedChange={(c) => toggleMember(p.id, c === true)}
                  />
                  <PersonAvatar id={p.id} />
                  <span className="truncate">{p.name}</span>
                </label>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              The project manager is always a member.
            </p>
          </fieldset>

          <DialogFooter className="gap-2 pt-2 sm:gap-0">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Create project</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function Projects() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [list, setList] = useState<Project[]>(() => [...projects]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [manager, setManager] = useState("all");
  const [sort, setSort] = useState("deadline");
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 450);
    return () => clearTimeout(t);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return list
      .filter(
        (p) =>
          (!q ||
            p.name.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q)) &&
          (status === "all" || p.status === status) &&
          (manager === "all" || p.manager === manager),
      )
      .sort((a, b) =>
        sort === "deadline"
          ? a.deadline.localeCompare(b.deadline)
          : (recency[a.id] ?? -1) - (recency[b.id] ?? -1),
      );
  }, [list, query, status, manager, sort]);

  const clearFilters = () => {
    setQuery("");
    setStatus("all");
    setManager("all");
  };

  const handleCreate = (p: Project) => {
    // Share with the rest of the mock app so the project page resolves it.
    if (!projects.some((x) => x.id === p.id)) projects.unshift(p);
    setList([...projects]);
    toast.success("Project created", {
      description: `${p.name} is ready for its first tasks.`,
      action: {
        label: "Open",
        onClick: () => navigate(`/projects/${p.id}`),
      },
    });
  };

  const filtersActive = query || status !== "all" || manager !== "all";

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
          <p className="mt-1.5 max-w-xl text-muted-foreground">
            Every project you can access, with its owner, progress and
            deadline.
          </p>
        </div>
        <Button className="gap-1.5" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          Create project
        </Button>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search projects"
            placeholder="Search projects"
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
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={manager} onValueChange={setManager}>
          <SelectTrigger
            className="h-10 w-[calc(50%-4px)] bg-card sm:w-[190px]"
            aria-label="Filter by project manager"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All managers</SelectItem>
            {managers.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={sort} onValueChange={setSort}>
          <SelectTrigger
            className="h-10 w-full bg-card sm:ml-auto sm:w-[200px]"
            aria-label="Sort projects"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="deadline">Sort: Deadline</SelectItem>
            <SelectItem value="updated">Sort: Recently updated</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <ul
          className="grid gap-4 lg:grid-cols-2"
          aria-busy="true"
          aria-label="Loading projects"
        >
          {[0, 1, 2, 3].map((i) => (
            <CardSkeleton key={i} />
          ))}
        </ul>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-muted-foreground">
            {filtersActive ? (
              <SearchX className="h-5 w-5" aria-hidden />
            ) : (
              <FolderPlus className="h-5 w-5" aria-hidden />
            )}
          </span>
          <h2 className="mt-4 font-semibold">
            {filtersActive
              ? "No projects match your filters"
              : "No projects yet"}
          </h2>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            {filtersActive
              ? "Try a different search, or clear the filters to see everything."
              : "Projects you manage or belong to will show up here. Create one to get your team started."}
          </p>
          {filtersActive ? (
            <Button variant="outline" className="mt-5" onClick={clearFilters}>
              Clear filters
            </Button>
          ) : (
            <Button className="mt-5 gap-1.5" onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" />
              Create project
            </Button>
          )}
        </div>
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {filtered.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </ul>
      )}

      <CreateProjectDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreate={handleCreate}
      />
    </div>
  );
}
