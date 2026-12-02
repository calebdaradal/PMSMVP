import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Circle,
  CircleDashed,
  CircleDot,
  Equal,
  Eye,
  Flame,
  OctagonAlert,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  people,
  type Priority,
  type ProjectStatus,
  type TaskStatus,
} from "@/lib/mock-data";

const statusStyles: Record<
  TaskStatus,
  { cls: string; Icon: typeof Circle }
> = {
  "To Do": {
    cls: "bg-slate-100 text-slate-700 ring-slate-200",
    Icon: CircleDashed,
  },
  "In Progress": {
    cls: "bg-sky-50 text-sky-800 ring-sky-200",
    Icon: CircleDot,
  },
  "In Review": {
    cls: "bg-violet-50 text-violet-800 ring-violet-200",
    Icon: Eye,
  },
  Completed: {
    cls: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    Icon: CheckCircle2,
  },
  Blocked: {
    cls: "bg-red-50 text-red-800 ring-red-200",
    Icon: OctagonAlert,
  },
};

export function StatusChip({
  status,
  className,
}: {
  status: TaskStatus;
  className?: string;
}) {
  const { cls, Icon } = statusStyles[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
        cls,
        className,
      )}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {status}
    </span>
  );
}

const projectStatusStyles: Record<ProjectStatus, string> = {
  Planning: "bg-sky-50 text-sky-800 ring-sky-200",
  Active: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  "On Hold": "bg-amber-50 text-amber-900 ring-amber-200",
  Completed: "bg-slate-100 text-slate-700 ring-slate-200",
};

export function ProjectStatusChip({ status }: { status: ProjectStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
        projectStatusStyles[status],
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />
      {status}
    </span>
  );
}

const priorityStyles: Record<
  Priority,
  { cls: string; Icon: typeof Circle }
> = {
  Low: { cls: "text-slate-600", Icon: ArrowDown },
  Medium: { cls: "text-sky-700", Icon: Equal },
  High: { cls: "text-amber-700", Icon: ArrowUp },
  Urgent: { cls: "text-red-700", Icon: Flame },
};

export function PriorityChip({
  priority,
  className,
}: {
  priority: Priority;
  className?: string;
}) {
  const { cls, Icon } = priorityStyles[priority];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium",
        cls,
        className,
      )}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {priority}
    </span>
  );
}

export function OverdueTag({ label = "Overdue" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-md bg-red-50 px-1.5 py-0.5 text-xs font-medium text-red-800">
      <AlertCircle className="h-3 w-3" aria-hidden />
      {label}
    </span>
  );
}

const sizes = {
  xs: "h-5 w-5 text-[9px]",
  sm: "h-6 w-6 text-[10px]",
  md: "h-8 w-8 text-xs",
  lg: "h-10 w-10 text-sm",
};

export function PersonAvatar({
  id,
  size = "sm",
  className,
}: {
  id: string;
  size?: keyof typeof sizes;
  className?: string;
}) {
  const p = people[id];
  const initials = p.name
    .split(" ")
    .map((n) => n[0])
    .join("");
  return (
    <span
      title={p.name}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white",
        p.tone,
        sizes[size],
        className,
      )}
    >
      {initials}
    </span>
  );
}

export function AvatarStack({
  ids,
  max = 4,
  size = "sm",
}: {
  ids: string[];
  max?: number;
  size?: keyof typeof sizes;
}) {
  const shown = ids.slice(0, max);
  const extra = ids.length - shown.length;
  return (
    <div className="flex items-center -space-x-1.5">
      {shown.map((id) => (
        <PersonAvatar
          key={id}
          id={id}
          size={size}
          className="ring-2 ring-card"
        />
      ))}
      {extra > 0 && (
        <span
          className={cn(
            "inline-flex items-center justify-center rounded-full bg-secondary font-semibold text-muted-foreground ring-2 ring-card",
            sizes[size],
          )}
        >
          +{extra}
        </span>
      )}
    </div>
  );
}
