import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Ban,
  CheckCircle2,
  Info,
  Lock,
  Search,
  SearchX,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  APP_ROLES,
  adminUsers,
  type AdminUser,
  type AppRole,
} from "@/lib/mock-data";

type Tab = "users" | "roles" | "access" | "workspace";

const tabs: { id: Tab; label: string }[] = [
  { id: "users", label: "Users" },
  { id: "roles", label: "Roles" },
  { id: "access", label: "Access" },
  { id: "workspace", label: "Workspace" },
];

const roleInfo: Record<AppRole, string> = {
  Admin:
    "Full access. Manages people, roles, access and workspace settings, plus every project.",
  "Project Manager":
    "Creates and runs projects, manages project members, and assigns work.",
  Member:
    "Works on tasks in projects they belong to. No access to administration.",
};

function UserAvatar({ user, size = "h-9 w-9" }: { user: AdminUser; size?: string }) {
  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("");
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white",
        user.tone,
        size,
        !user.active && "opacity-60",
      )}
      aria-hidden
    >
      {initials}
    </span>
  );
}

function ActiveChip({ active }: { active: boolean }) {
  return active ? (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800">
      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
      Active
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-muted-foreground">
      <Ban className="h-3.5 w-3.5" aria-hidden />
      Deactivated
    </span>
  );
}

function PermissionDenied() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center rounded-2xl border border-border bg-card px-6 py-16 text-center shadow-sm">
      <span className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-muted-foreground">
        <Lock className="h-6 w-6" aria-hidden />
      </span>
      <h1 className="text-xl font-bold">Permission required</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Administration is only available to workspace admins. If you think you
        should have access, ask an admin to update your role.
      </p>
      <Button asChild className="mt-6">
        <Link to="/">Back to dashboard</Link>
      </Button>
    </div>
  );
}

export default function Administration() {
  const [params] = useSearchParams();
  // `?view=member` previews the permission-denied state for non-admins.
  const isAdmin = params.get("view") !== "member";

  const [tab, setTab] = useState<Tab>("users");
  const [users, setUsers] = useState<AdminUser[]>(adminUsers);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [confirm, setConfirm] = useState<AdminUser | null>(null);

  const [wsName, setWsName] = useState("Tandem");
  const [wsDomain, setWsDomain] = useState("company.com");
  const [defaultView, setDefaultView] = useState("list");
  const [allowPmCreate, setAllowPmCreate] = useState(true);
  const [digest, setDigest] = useState(true);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter(
      (u) =>
        (!q ||
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q)) &&
        (roleFilter === "all" || u.role === roleFilter),
    );
  }, [users, query, roleFilter]);

  if (!isAdmin) return <PermissionDenied />;

  const setRole = (u: AdminUser, role: AppRole) => {
    const admins = users.filter((x) => x.role === "Admin" && x.active).length;
    if (u.role === "Admin" && role !== "Admin" && admins <= 1) {
      toast.error("Keep at least one active admin", {
        description: "Assign another admin before changing this role.",
      });
      return;
    }
    setUsers((p) => p.map((x) => (x.id === u.id ? { ...x, role } : x)));
    toast.success(`${u.name} is now ${role === "Admin" ? "an" : "a"} ${role}`);
  };

  const requestToggle = (u: AdminUser, next: boolean) => {
    if (!next) {
      const admins = users.filter((x) => x.role === "Admin" && x.active).length;
      if (u.role === "Admin" && admins <= 1) {
        toast.error("Keep at least one active admin", {
          description: "Assign another admin before deactivating this account.",
        });
        return;
      }
      setConfirm(u);
      return;
    }
    setUsers((p) => p.map((x) => (x.id === u.id ? { ...x, active: true } : x)));
    toast.success(`${u.name} was reactivated`);
  };

  const deactivate = () => {
    if (!confirm) return;
    setUsers((p) =>
      p.map((x) => (x.id === confirm.id ? { ...x, active: false } : x)),
    );
    toast.success(`${confirm.name} was deactivated`);
    setConfirm(null);
  };

  const cols = "md:grid md:grid-cols-[minmax(0,1fr)_170px_130px_120px]";

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Administration</h1>
        <p className="mt-1.5 text-muted-foreground">
          Manage who can use the workspace and what they can do.
        </p>
      </header>

      <div
        role="tablist"
        aria-label="Administration sections"
        className="flex gap-6 overflow-x-auto border-b border-border"
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "-mb-px shrink-0 border-b-2 px-1 pb-3 pt-1 text-sm font-semibold transition-colors",
              tab === t.id
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "users" && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-72">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search users"
                placeholder="Search by name or email"
                className="h-10 bg-card pl-9"
              />
            </div>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger
                className="h-10 w-full bg-card sm:w-[180px]"
                aria-label="Filter by role"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All roles</SelectItem>
                {APP_ROLES.map((r) => (
                  <SelectItem key={r} value={r}>
                    {r}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {filtered.length === 0 ? (
            <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
              <span className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-muted-foreground">
                <SearchX className="h-6 w-6" aria-hidden />
              </span>
              <h2 className="text-lg font-semibold">No users found</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Try a different name or email.
              </p>
              <Button
                variant="outline"
                className="mt-5"
                onClick={() => {
                  setQuery("");
                  setRoleFilter("all");
                }}
              >
                Clear search
              </Button>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
              <div
                className={cn(
                  "hidden items-center gap-4 border-b border-border bg-secondary/50 px-5 py-2.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground",
                  cols,
                )}
              >
                <span>User</span>
                <span>Role</span>
                <span>Status</span>
                <span>Last active</span>
              </div>
              <ul className="divide-y divide-border">
                {filtered.map((u) => (
                  <li
                    key={u.id}
                    className={cn(
                      "flex flex-col gap-3 px-4 py-4 sm:px-5 md:items-center md:gap-4",
                      cols,
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <UserAvatar user={u} />
                      <div className="min-w-0">
                        <p
                          className={cn(
                            "truncate text-sm font-semibold",
                            !u.active && "text-muted-foreground",
                          )}
                        >
                          {u.name}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {u.email}
                        </p>
                      </div>
                    </div>
                    <Select
                      value={u.role}
                      onValueChange={(v) => setRole(u, v as AppRole)}
                      disabled={!u.active}
                    >
                      <SelectTrigger
                        className="h-9 w-full md:w-[170px]"
                        aria-label={`Role for ${u.name}`}
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {APP_ROLES.map((r) => (
                          <SelectItem key={r} value={r}>
                            {r}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <div>
                      <ActiveChip active={u.active} />
                    </div>
                    <span className="text-sm text-muted-foreground">
                      <span className="md:hidden">Last active: </span>
                      {u.lastActive}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {tab === "roles" && (
        <section className="grid gap-4 md:grid-cols-3">
          {APP_ROLES.map((r) => {
            const members = users.filter((u) => u.role === r);
            return (
              <div
                key={r}
                className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-sm"
              >
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-primary" aria-hidden />
                  <h2 className="font-semibold">{r}</h2>
                  <span className="ml-auto rounded-full bg-secondary px-2 py-0.5 text-xs font-medium">
                    {members.length}
                  </span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  {roleInfo[r]}
                </p>
                <ul className="mt-4 space-y-2 border-t border-border pt-4">
                  {members.map((u) => (
                    <li key={u.id} className="flex items-center gap-2.5">
                      <UserAvatar user={u} size="h-7 w-7" />
                      <span
                        className={cn(
                          "truncate text-sm",
                          !u.active && "text-muted-foreground",
                        )}
                      >
                        {u.name}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
          <p className="text-sm text-muted-foreground md:col-span-3">
            Change someone's role from the{" "}
            <button
              className="font-semibold text-primary underline-offset-2 hover:underline"
              onClick={() => setTab("users")}
            >
              Users tab
            </button>
            .
          </p>
        </section>
      )}

      {tab === "access" && (
        <section className="space-y-4">
          <div className="flex items-start gap-3 rounded-2xl border border-border bg-secondary/50 p-4 text-sm">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
            <p className="text-muted-foreground">
              People sign in with their company Microsoft account. Deactivating
              someone here removes their access to Tandem. It does not change
              their Microsoft account.
            </p>
          </div>
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            {users.map((u) => (
              <li
                key={u.id}
                className="flex items-center gap-3 px-4 py-4 sm:px-5"
              >
                <UserAvatar user={u} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{u.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {u.email}
                  </p>
                </div>
                <div className="hidden sm:block">
                  <ActiveChip active={u.active} />
                </div>
                <Switch
                  checked={u.active}
                  onCheckedChange={(v) => requestToggle(u, v)}
                  aria-label={`${u.active ? "Deactivate" : "Activate"} ${u.name}`}
                />
              </li>
            ))}
          </ul>
        </section>
      )}

      {tab === "workspace" && (
        <section className="max-w-2xl space-y-6 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
          <div className="space-y-2">
            <Label htmlFor="ws-name">Workspace name</Label>
            <Input
              id="ws-name"
              value={wsName}
              onChange={(e) => setWsName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ws-domain">Company email domain</Label>
            <Input
              id="ws-domain"
              value={wsDomain}
              onChange={(e) => setWsDomain(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Only Microsoft accounts on this domain can sign in.
            </p>
          </div>
          <div className="space-y-2">
            <Label>Default task view</Label>
            <Select value={defaultView} onValueChange={setDefaultView}>
              <SelectTrigger className="w-full sm:w-[220px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="list">List</SelectItem>
                <SelectItem value="kanban">Kanban</SelectItem>
                <SelectItem value="calendar">Calendar</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-4 border-t border-border pt-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <Label htmlFor="ws-pm">Project Managers can create projects</Label>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  When off, only admins can start new projects.
                </p>
              </div>
              <Switch
                id="ws-pm"
                checked={allowPmCreate}
                onCheckedChange={setAllowPmCreate}
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <div>
                <Label htmlFor="ws-digest">Daily deadline digest</Label>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Remind people about tasks due today and overdue work.
                </p>
              </div>
              <Switch id="ws-digest" checked={digest} onCheckedChange={setDigest} />
            </div>
          </div>
          <div className="flex justify-end">
            <Button
              onClick={() => toast.success("Workspace settings saved")}
              disabled={!wsName.trim()}
            >
              Save changes
            </Button>
          </div>
        </section>
      )}

      <AlertDialog open={!!confirm} onOpenChange={(o) => !o && setConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Deactivate {confirm?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              They will lose access to Tandem right away. Their tasks and
              comments stay in place, and you can reactivate them at any time.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={deactivate}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Deactivate
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
