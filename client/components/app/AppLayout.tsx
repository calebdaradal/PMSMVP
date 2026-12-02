import { createContext, useContext, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import {
  Bell,
  CheckSquare,
  ChevronsUpDown,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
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
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PersonAvatar } from "@/components/app/primitives";
import {
  PRIORITIES,
  currentUser,
  currentUserEmail,
  people,
  projects,
  TASK_STATUSES,
} from "@/lib/mock-data";
import { toast } from "sonner";

const NewTaskContext = createContext<() => void>(() => {});
export const useNewTask = () => useContext(NewTaskContext);

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/projects", label: "Projects", icon: FolderKanban },
  { to: "/my-tasks", label: "My Tasks", icon: CheckSquare, badge: "6" },
  { to: "/notifications", label: "Notifications", icon: Bell, badge: "3" },
];

const titles: [string, string][] = [
  ["/projects", "Projects"],
  ["/my-tasks", "My Tasks"],
  ["/notifications", "Notifications"],
  ["/administration", "Administration"],
  ["/settings", "Settings"],
];

function usePageTitle() {
  const { pathname } = useLocation();
  if (pathname === "/") return "Dashboard";
  return titles.find(([p]) => pathname.startsWith(p))?.[1] ?? "Tandem";
}

function Logo() {
  return (
    <Link
      to="/"
      className="flex items-center gap-2.5 rounded-md px-2 py-1 outline-offset-4"
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden>
          <path
            d="M5 12.5l4.2 4.2L19 7"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="text-lg font-bold tracking-tight">Tandem</span>
    </Link>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const itemCls = ({ isActive }: { isActive: boolean }) =>
    cn(
      "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
      isActive
        ? "bg-sidebar-accent text-sidebar-accent-foreground"
        : "text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
    );

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-3">
        <Logo />
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-4" aria-label="Primary">
        <ul className="space-y-0.5">
          {nav.map(({ to, label, icon: Icon, end, badge }) => (
            <li key={to}>
              <NavLink to={to} end={end} className={itemCls} onClick={onNavigate}>
                <Icon className="h-[18px] w-[18px]" aria-hidden />
                <span className="flex-1">{label}</span>
                {badge && (
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                    {badge}
                  </span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>

        <p className="mb-2 mt-8 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Pinned projects
        </p>
        <ul className="space-y-0.5">
          {projects.slice(0, 3).map((p) => (
            <li key={p.id}>
              <NavLink
                to={`/projects/${p.id}`}
                className={itemCls}
                onClick={onNavigate}
              >
                <span
                  className={cn("h-2.5 w-2.5 rounded-sm", p.dot)}
                  aria-hidden
                />
                <span className="truncate">{p.name}</span>
              </NavLink>
            </li>
          ))}
        </ul>

        <p className="mb-2 mt-8 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Workspace
        </p>
        <ul className="space-y-0.5">
          <li>
            <NavLink to="/administration" className={itemCls} onClick={onNavigate}>
              <ShieldCheck className="h-[18px] w-[18px]" aria-hidden />
              Administration
            </NavLink>
          </li>
          <li>
            <NavLink to="/settings" className={itemCls} onClick={onNavigate}>
              <Settings className="h-[18px] w-[18px]" aria-hidden />
              Settings
            </NavLink>
          </li>
        </ul>
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <div className="flex items-center gap-3 rounded-lg px-2 py-1.5">
          <PersonAvatar id={currentUser.id} size="md" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{currentUser.name}</p>
            <p className="truncate text-xs text-muted-foreground">
              {currentUser.role}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function NewTaskDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-[540px]">
        <DialogHeader>
          <DialogTitle className="text-xl">New task</DialogTitle>
          <DialogDescription>
            Only a title and project are required. Everything else can be
            added later.
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            onOpenChange(false);
            toast.success("Task created", {
              description: "It now appears in every view of the project.",
            });
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="nt-title">
              Task title <span className="text-destructive">*</span>
            </Label>
            <Input id="nt-title" placeholder="e.g. Draft the release notes" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>
                Project <span className="text-destructive">*</span>
              </Label>
              <Select defaultValue="haulr">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {projects.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Assignee</Label>
              <Select defaultValue="ren">
                <SelectTrigger>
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
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select defaultValue="To Do">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TASK_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Priority</Label>
              <Select defaultValue="Medium">
                <SelectTrigger>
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
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="nt-start">Start date</Label>
              <Input id="nt-start" type="date" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="nt-due">Due date</Label>
              <Input id="nt-due" type="date" />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="nt-desc">Description</Label>
            <Textarea
              id="nt-desc"
              rows={3}
              placeholder="Add context, links or acceptance criteria"
            />
          </div>

          <DialogFooter className="gap-2 pt-2 sm:gap-0">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Create task</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function AppLayout() {
  const [drawer, setDrawer] = useState(false);
  const [newTask, setNewTask] = useState(false);
  const title = usePageTitle();

  return (
    <NewTaskContext.Provider value={() => setNewTask(true)}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>

      <div className="min-h-screen bg-background">
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-sidebar-border bg-sidebar lg:block">
          <SidebarContent />
        </aside>

        <Sheet open={drawer} onOpenChange={setDrawer}>
          <SheetContent
            side="left"
            className="w-72 border-sidebar-border bg-sidebar p-0 sm:max-w-[18rem]"
          >
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            <SidebarContent onNavigate={() => setDrawer(false)} />
          </SheetContent>
        </Sheet>

        <div className="lg:pl-64">
          <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border/70 bg-background/85 px-4 backdrop-blur sm:px-6 lg:px-8">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setDrawer(true)}
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <h2 className="hidden text-base font-semibold sm:block">{title}</h2>

            <div className="relative min-w-0 w-full max-w-md sm:ml-6">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                aria-label="Search projects and tasks"
                placeholder="Search projects and tasks"
                className="h-10 rounded-lg border-transparent bg-secondary pl-9 pr-12 shadow-none focus-visible:bg-card"
              />
              <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-border bg-card px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground sm:block">
                ⌘K
              </kbd>
            </div>

            <div className="ml-auto flex shrink-0 items-center gap-3">
            <Button asChild variant="ghost" size="icon" className="relative">
              <Link to="/notifications" aria-label="Notifications, 3 unread">
                <Bell className="h-5 w-5" />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-amber-500 ring-2 ring-background" />
              </Link>
            </Button>

            <Button
              onClick={() => setNewTask(true)}
              className="hidden gap-1.5 sm:inline-flex"
            >
              <Plus className="h-4 w-4" />
              New task
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="flex items-center gap-1 rounded-full p-0.5 hover:bg-secondary"
                  aria-label="Account menu"
                >
                  <PersonAvatar id={currentUser.id} size="md" />
                  <ChevronsUpDown
                    className="mr-1 hidden h-3.5 w-3.5 text-muted-foreground sm:block"
                    aria-hidden
                  />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuLabel className="font-normal">
                  <p className="text-sm font-semibold">{currentUser.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {currentUserEmail}
                  </p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/sign-in">
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign out
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            </div>
          </header>

          <main
            id="main"
            className="mx-auto w-full max-w-[1280px] px-4 pb-24 pt-6 sm:px-6 lg:px-8 lg:pt-8"
          >
            <Outlet />
          </main>

          <Button
            onClick={() => setNewTask(true)}
            size="icon"
            className="fixed bottom-5 right-5 z-20 h-14 w-14 rounded-full shadow-lg sm:hidden"
            aria-label="New task"
          >
            <Plus className="h-6 w-6" />
          </Button>
        </div>
      </div>

      <NewTaskDialog open={newTask} onOpenChange={setNewTask} />
    </NewTaskContext.Provider>
  );
}
