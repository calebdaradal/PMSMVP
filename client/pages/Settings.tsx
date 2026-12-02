import { useState, type ReactNode } from "react";
import { Info } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PersonAvatar } from "@/components/app/primitives";
import { currentUser, currentUserEmail } from "@/lib/mock-data";

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="grid gap-4 border-b border-border py-8 first:pt-0 last:border-b-0 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-10">
      <div>
        <h2 className="font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        {children}
      </div>
    </section>
  );
}

function ToggleRow({
  id,
  label,
  hint,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  hint: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <Label htmlFor={id}>{label}</Label>
        <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

export default function Settings() {
  const [prefs, setPrefs] = useState({
    assigned: true,
    mention: true,
    deadline: true,
    update: false,
    membership: true,
  });
  const [landing, setLanding] = useState("dashboard");
  const [taskView, setTaskView] = useState("list");
  const [dateFormat, setDateFormat] = useState("mdy");
  const [weekStart, setWeekStart] = useState("mon");

  const toggle = (k: keyof typeof prefs) => (v: boolean) =>
    setPrefs((p) => ({ ...p, [k]: v }));

  return (
    <div>
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="mt-1.5 text-muted-foreground">
          Personal preferences for how Tandem works for you.
        </p>
      </header>

      <Section
        title="Profile"
        description="Your details come from your company Microsoft account."
      >
        <div className="flex items-center gap-4">
          <PersonAvatar id={currentUser.id} size="lg" />
          <div className="min-w-0">
            <p className="font-semibold">{currentUser.name}</p>
            <p className="truncate text-sm text-muted-foreground">
              {currentUserEmail}
            </p>
          </div>
        </div>
        <div className="mt-5 space-y-2">
          <Label htmlFor="display-name">Display name</Label>
          <Input id="display-name" value={currentUser.name} readOnly disabled />
        </div>
        <p className="mt-3 flex items-start gap-2 text-xs text-muted-foreground">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
          To change your name or photo, update your Microsoft account.
        </p>
      </Section>

      <Section
        title="Notifications"
        description="Choose which updates appear in your notification list."
      >
        <div className="space-y-5">
          <ToggleRow
            id="n-assigned"
            label="Task assignments"
            hint="When someone assigns a task to you."
            checked={prefs.assigned}
            onChange={toggle("assigned")}
          />
          <ToggleRow
            id="n-mention"
            label="Mentions"
            hint="When someone mentions you in a comment."
            checked={prefs.mention}
            onChange={toggle("mention")}
          />
          <ToggleRow
            id="n-deadline"
            label="Deadline reminders"
            hint="Due soon and overdue reminders for your tasks."
            checked={prefs.deadline}
            onChange={toggle("deadline")}
          />
          <ToggleRow
            id="n-update"
            label="Task updates"
            hint="Status and due date changes on tasks you follow."
            checked={prefs.update}
            onChange={toggle("update")}
          />
          <ToggleRow
            id="n-membership"
            label="Project membership"
            hint="When you are added to or removed from a project."
            checked={prefs.membership}
            onChange={toggle("membership")}
          />
        </div>
      </Section>

      <Section
        title="Preferences"
        description="Defaults for where you land and how dates look."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Start page</Label>
            <Select value={landing} onValueChange={setLanding}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="dashboard">Dashboard</SelectItem>
                <SelectItem value="projects">Projects</SelectItem>
                <SelectItem value="my-tasks">My Tasks</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Default task view</Label>
            <Select value={taskView} onValueChange={setTaskView}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="list">List</SelectItem>
                <SelectItem value="kanban">Kanban</SelectItem>
                <SelectItem value="calendar">Calendar</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Date format</Label>
            <Select value={dateFormat} onValueChange={setDateFormat}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="mdy">Dec 2, 2026</SelectItem>
                <SelectItem value="dmy">2 Dec 2026</SelectItem>
                <SelectItem value="iso">2026-12-02</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Week starts on</Label>
            <Select value={weekStart} onValueChange={setWeekStart}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="mon">Monday</SelectItem>
                <SelectItem value="sun">Sunday</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="mt-6 flex justify-end">
          <Button onClick={() => toast.success("Settings saved")}>
            Save changes
          </Button>
        </div>
      </Section>
    </div>
  );
}
