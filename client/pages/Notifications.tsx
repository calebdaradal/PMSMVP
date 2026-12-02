import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AtSign,
  BellRing,
  CheckCheck,
  CircleAlert,
  ClipboardCheck,
  Clock,
  RefreshCw,
  UserPlus,
  Users,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  notifications as seed,
  people,
  type AppNotification,
  type NotificationType,
} from "@/lib/mock-data";

const typeMeta: Record<
  NotificationType,
  { label: string; icon: LucideIcon; tile: string }
> = {
  assigned: {
    label: "Assigned",
    icon: ClipboardCheck,
    tile: "bg-teal-50 text-teal-800",
  },
  mention: {
    label: "Mention",
    icon: AtSign,
    tile: "bg-sky-50 text-sky-800",
  },
  deadline: {
    label: "Deadline reminder",
    icon: Clock,
    tile: "bg-amber-50 text-amber-800",
  },
  overdue: {
    label: "Overdue",
    icon: CircleAlert,
    tile: "bg-red-50 text-red-800",
  },
  update: {
    label: "Task update",
    icon: RefreshCw,
    tile: "bg-secondary text-foreground",
  },
  membership: {
    label: "Project membership",
    icon: UserPlus,
    tile: "bg-emerald-50 text-emerald-800",
  },
};

const groups: AppNotification["group"][] = ["Today", "Earlier"];

function NotificationRow({
  n,
  onOpen,
  onRead,
}: {
  n: AppNotification;
  onOpen: (n: AppNotification) => void;
  onRead: (id: string) => void;
}) {
  const meta = typeMeta[n.type];
  const Icon = meta.icon;
  const who = n.who ? people[n.who]?.name : undefined;

  return (
    <li
      className={cn(
        "group relative flex items-start gap-3 px-4 py-4 transition-colors sm:px-5",
        n.read ? "bg-card" : "bg-primary/[0.04]",
      )}
    >
      <span
        className={cn(
          "mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
          meta.tile,
        )}
        aria-hidden
      >
        <Icon className="h-4 w-4" />
      </span>

      <button
        onClick={() => onOpen(n)}
        className="min-w-0 flex-1 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="sr-only">
          {n.read ? "Read. " : "Unread. "}
          {meta.label}.{" "}
        </span>
        <p
          className={cn(
            "text-sm leading-relaxed",
            n.read ? "text-muted-foreground" : "text-foreground",
          )}
        >
          {who && <span className="font-semibold text-foreground">{who} </span>}
          {n.text}{" "}
          <span className="font-semibold text-foreground">{n.target}</span>
        </p>
        <p className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
          <span>{meta.label}</span>
          <span aria-hidden>·</span>
          <span>{n.time}</span>
        </p>
      </button>

      <div className="flex shrink-0 items-center gap-2">
        {!n.read && (
          <>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 px-2.5 text-xs opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
              onClick={() => onRead(n.id)}
            >
              Mark as read
            </Button>
            <span
              className="h-2.5 w-2.5 rounded-full bg-primary"
              role="img"
              aria-label="Unread"
            />
          </>
        )}
      </div>
    </li>
  );
}

export default function Notifications() {
  const navigate = useNavigate();
  const [items, setItems] = useState<AppNotification[]>(seed);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const unread = items.filter((n) => !n.read).length;
  const visible = items.filter((n) => filter === "all" || !n.read);

  const markRead = (id: string) =>
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));

  const markAll = () => {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    toast.success("All notifications marked as read");
  };

  const open = (n: AppNotification) => {
    markRead(n.id);
    navigate(n.to);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Notifications</h1>
          <p className="mt-1.5 text-muted-foreground">
            {unread > 0
              ? `You have ${unread} unread ${unread === 1 ? "notification" : "notifications"}.`
              : "You're all caught up."}
          </p>
        </div>
        <Button
          variant="outline"
          className="bg-card"
          onClick={markAll}
          disabled={unread === 0}
        >
          <CheckCheck className="h-4 w-4" aria-hidden />
          Mark all as read
        </Button>
      </header>

      <div
        role="tablist"
        aria-label="Notification filter"
        className="flex gap-6 border-b border-border"
      >
        {(
          [
            ["all", "All", items.length],
            ["unread", "Unread", unread],
          ] as const
        ).map(([id, label, count]) => (
          <button
            key={id}
            role="tab"
            aria-selected={filter === id}
            onClick={() => setFilter(id)}
            className={cn(
              "-mb-px flex items-center gap-2 border-b-2 px-1 pb-3 pt-1 text-sm font-semibold transition-colors",
              filter === id
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {label}
            <span className="rounded-full bg-secondary px-2 py-0.5 text-xs">
              {count}
            </span>
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <span className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-muted-foreground">
            <BellRing className="h-6 w-6" aria-hidden />
          </span>
          <h2 className="text-lg font-semibold">
            {items.length === 0 ? "No notifications yet" : "You're all caught up"}
          </h2>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            {items.length === 0
              ? "Assignments, mentions and deadline reminders will appear here."
              : "There's nothing unread right now."}
          </p>
          {filter === "unread" && items.length > 0 && (
            <Button variant="outline" className="mt-5" onClick={() => setFilter("all")}>
              <Users className="h-4 w-4" aria-hidden />
              View all notifications
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {groups.map((g) => {
            const rows = visible.filter((n) => n.group === g);
            if (rows.length === 0) return null;
            return (
              <section key={g} aria-labelledby={`notif-${g}`}>
                <h2
                  id={`notif-${g}`}
                  className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground"
                >
                  {g}
                </h2>
                <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                  {rows.map((n) => (
                    <NotificationRow
                      key={n.id}
                      n={n}
                      onOpen={open}
                      onRead={markRead}
                    />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
