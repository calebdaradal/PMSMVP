export type TaskStatus =
  | "To Do"
  | "In Progress"
  | "In Review"
  | "Completed"
  | "Blocked";
export type Priority = "Low" | "Medium" | "High" | "Urgent";
export type ProjectStatus = "Planning" | "Active" | "On Hold" | "Completed";

export const TASK_STATUSES: TaskStatus[] = [
  "To Do",
  "In Progress",
  "In Review",
  "Completed",
  "Blocked",
];
export const PRIORITIES: Priority[] = ["Low", "Medium", "High", "Urgent"];

export interface Person {
  id: string;
  name: string;
  role: string;
  tone: string;
}

export const people: Record<string, Person> = {
  ren: { id: "ren", name: "Ren Suzuki", role: "Admin", tone: "bg-teal-700" },
  maya: {
    id: "maya",
    name: "Maya Okafor",
    role: "Project Manager",
    tone: "bg-amber-600",
  },
  alex: { id: "alex", name: "Alex Rivera", role: "Member", tone: "bg-sky-700" },
  priya: {
    id: "priya",
    name: "Priya Nair",
    role: "Member",
    tone: "bg-rose-700",
  },
  tom: { id: "tom", name: "Tom Becker", role: "Member", tone: "bg-indigo-700" },
  sofia: {
    id: "sofia",
    name: "Sofia Lindqvist",
    role: "Project Manager",
    tone: "bg-emerald-700",
  },
};

export const currentUser = people.ren;
export const currentUserEmail = "ren.suzuki@company.com";

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  manager: string;
  members: string[];
  progress: number;
  start: string;
  deadline: string;
  openTasks: number;
  overdueTasks: number;
  dot: string;
}

export const projects: Project[] = [
  {
    id: "haulr",
    name: "Haulr",
    description:
      "Customer-facing logistics tracker: live shipment status, delivery windows and proof-of-delivery for our partner fleet.",
    status: "Active",
    manager: "maya",
    members: ["maya", "alex", "priya", "tom", "ren"],
    progress: 25,
    start: "2026-09-14",
    deadline: "2026-12-18",
    openTasks: 9,
    overdueTasks: 1,
    dot: "bg-teal-600",
  },
  {
    id: "website-relaunch",
    name: "Website Relaunch",
    description:
      "Rebuild the marketing site with the new brand, faster pages and a simpler content workflow.",
    status: "Active",
    manager: "sofia",
    members: ["sofia", "priya", "ren", "alex"],
    progress: 42,
    start: "2026-10-05",
    deadline: "2027-01-29",
    openTasks: 14,
    overdueTasks: 1,
    dot: "bg-amber-500",
  },
  {
    id: "onboarding-revamp",
    name: "Onboarding Revamp",
    description:
      "A smoother first two weeks for new hires, with checklists, buddies and clear owners.",
    status: "Planning",
    manager: "maya",
    members: ["maya", "tom", "sofia"],
    progress: 8,
    start: "2026-12-07",
    deadline: "2027-03-12",
    openTasks: 6,
    overdueTasks: 0,
    dot: "bg-sky-500",
  },
  {
    id: "billing-migration",
    name: "Billing Migration",
    description:
      "Move invoicing to the new billing provider without interrupting customer payments.",
    status: "On Hold",
    manager: "sofia",
    members: ["sofia", "alex", "tom"],
    progress: 64,
    start: "2026-08-03",
    deadline: "2027-02-05",
    openTasks: 5,
    overdueTasks: 0,
    dot: "bg-rose-500",
  },
];

export const getProject = (id?: string) =>
  projects.find((p) => p.id === id) ?? projects[0];

export interface Subtask {
  title: string;
  done: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  project: string;
  assignee: string | null;
  status: TaskStatus;
  priority: Priority;
  start?: string;
  due?: string;
  subtasks: Subtask[];
  attachments: { name: string; type: string; size: string }[];
}

export const TODAY = "2026-12-02";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const dayDiff = (iso: string) =>
  Math.round(
    (new Date(iso + "T00:00:00Z").getTime() -
      new Date(TODAY + "T00:00:00Z").getTime()) /
      86400000,
  );

export function formatDate(iso?: string) {
  if (!iso) return "No date";
  const [y, m, d] = iso.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}${y !== 2026 ? `, ${y}` : ""}`;
}

export function relativeDue(iso?: string) {
  if (!iso) return "No due date";
  const diff = dayDiff(iso);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  if (diff < -1) return `${Math.abs(diff)} days overdue`;
  return formatDate(iso);
}

export const isOverdue = (t: Pick<Task, "due" | "status">) =>
  !!t.due && t.status !== "Completed" && dayDiff(t.due) < 0;

export const isDueToday = (t: Pick<Task, "due" | "status">) =>
  !!t.due && t.status !== "Completed" && dayDiff(t.due) === 0;

export const haulrTasks: Task[] = [
  {
    id: "HAU-41",
    title: "Review API requirements",
    description:
      "Walk through the carrier API spec with Alex and list anything we cannot support in v1. Capture open questions in the comments so they are easy to find later.",
    project: "haulr",
    assignee: "ren",
    status: "In Progress",
    priority: "High",
    start: "2026-11-27",
    due: "2026-12-03",
    subtasks: [
      { title: "Read carrier API spec", done: true },
      { title: "List unsupported endpoints", done: true },
      { title: "Agree scope with Alex", done: false },
      { title: "Share summary with the team", done: false },
    ],
    attachments: [
      { name: "carrier-api-spec-v3.pdf", type: "PDF", size: "1.2 MB" },
      { name: "endpoint-matrix.xlsx", type: "Spreadsheet", size: "86 KB" },
    ],
  },
  {
    id: "HAU-38",
    title: "Delivery window picker",
    description:
      "Let customers choose a two-hour delivery window from the tracking page.",
    project: "haulr",
    assignee: "priya",
    status: "In Review",
    priority: "High",
    start: "2026-11-24",
    due: "2026-12-04",
    subtasks: [
      { title: "Design states", done: true },
      { title: "Build component", done: true },
      { title: "Accessibility pass", done: false },
    ],
    attachments: [],
  },
  {
    id: "HAU-33",
    title: "Proof-of-delivery photo upload",
    description:
      "Drivers can attach a photo when completing a drop. Needs graceful handling for poor connections.",
    project: "haulr",
    assignee: "alex",
    status: "Blocked",
    priority: "Urgent",
    start: "2026-11-16",
    due: "2026-11-28",
    subtasks: [
      { title: "Storage bucket set up", done: true },
      { title: "Upload with retry", done: false },
    ],
    attachments: [{ name: "pod-flow.png", type: "Image", size: "420 KB" }],
  },
  {
    id: "HAU-29",
    title: "Shipment status email templates",
    description: "Four transactional emails: booked, out for delivery, delivered, delayed.",
    project: "haulr",
    assignee: "maya",
    status: "To Do",
    priority: "Medium",
    due: "2026-12-09",
    subtasks: [],
    attachments: [],
  },
  {
    id: "HAU-44",
    title: "Set up error monitoring",
    description: "Connect the tracker app to our error monitoring workspace.",
    project: "haulr",
    assignee: "tom",
    status: "To Do",
    priority: "Low",
    due: "2026-12-11",
    subtasks: [],
    attachments: [],
  },
  {
    id: "HAU-36",
    title: "Driver app handoff notes",
    description: "Document the handoff between driver app events and the tracker.",
    project: "haulr",
    assignee: "ren",
    status: "To Do",
    priority: "Medium",
    due: "2026-12-02",
    subtasks: [
      { title: "Event list", done: false },
      { title: "Sequence diagram", done: false },
    ],
    attachments: [],
  },
  {
    id: "HAU-27",
    title: "Live map performance audit",
    description: "Find out why the map stutters with more than 200 vehicles.",
    project: "haulr",
    assignee: "alex",
    status: "In Progress",
    priority: "Urgent",
    start: "2026-11-30",
    due: "2026-12-07",
    subtasks: [
      { title: "Profile render time", done: true },
      { title: "Cluster markers", done: false },
      { title: "Test on mid-range phones", done: false },
    ],
    attachments: [],
  },
  {
    id: "HAU-31",
    title: "Customer tracking page copy",
    description: "Plain-language copy for every tracking state.",
    project: "haulr",
    assignee: "priya",
    status: "In Review",
    priority: "Low",
    due: "2026-12-05",
    subtasks: [],
    attachments: [],
  },
  {
    id: "HAU-22",
    title: "Partner onboarding checklist",
    description: "A one-page checklist partners can follow to connect their fleet.",
    project: "haulr",
    assignee: "maya",
    status: "Completed",
    priority: "Medium",
    due: "2026-11-25",
    subtasks: [
      { title: "Draft", done: true },
      { title: "Legal review", done: true },
    ],
    attachments: [],
  },
  {
    id: "HAU-19",
    title: "Authentication with company SSO",
    description: "Staff sign in with their Microsoft work account.",
    project: "haulr",
    assignee: "tom",
    status: "Completed",
    priority: "High",
    due: "2026-11-20",
    subtasks: [],
    attachments: [],
  },
  {
    id: "HAU-24",
    title: "Define delivery exception rules",
    description: "What counts as delayed, failed or rescheduled, and who gets told.",
    project: "haulr",
    assignee: null,
    status: "To Do",
    priority: "Medium",
    due: "2026-12-14",
    subtasks: [],
    attachments: [],
  },
  {
    id: "HAU-17",
    title: "Brand the tracking page",
    description: "Apply partner logo and colors to the customer-facing page.",
    project: "haulr",
    assignee: "priya",
    status: "Completed",
    priority: "Low",
    due: "2026-11-18",
    subtasks: [],
    attachments: [],
  },
];

export interface MyTask {
  id: string;
  title: string;
  project: string;
  status: TaskStatus;
  priority: Priority;
  due: string;
}

export const myTasks: MyTask[] = [
  {
    id: "HAU-36",
    title: "Driver app handoff notes",
    project: "haulr",
    status: "To Do",
    priority: "Medium",
    due: "2026-12-02",
  },
  {
    id: "WEB-12",
    title: "Approve homepage hero direction",
    project: "website-relaunch",
    status: "In Review",
    priority: "High",
    due: "2026-12-02",
  },
  {
    id: "BIL-08",
    title: "Confirm invoice export format",
    project: "billing-migration",
    status: "Blocked",
    priority: "Urgent",
    due: "2026-11-30",
  },
  {
    id: "HAU-41",
    title: "Review API requirements",
    project: "haulr",
    status: "In Progress",
    priority: "High",
    due: "2026-12-03",
  },
  {
    id: "WEB-15",
    title: "Write launch announcement",
    project: "website-relaunch",
    status: "To Do",
    priority: "Medium",
    due: "2026-12-08",
  },
  {
    id: "ONB-03",
    title: "Draft week-one buddy guide",
    project: "onboarding-revamp",
    status: "To Do",
    priority: "Low",
    due: "2026-12-16",
  },
];

export interface ActivityItem {
  who: string;
  text: string;
  target: string;
  time: string;
}

export const recentActivity: ActivityItem[] = [
  {
    who: "alex",
    text: "mentioned you in a comment on",
    target: "Review API requirements",
    time: "12 min ago",
  },
  {
    who: "priya",
    text: "moved to In Review:",
    target: "Delivery window picker",
    time: "1 h ago",
  },
  {
    who: "maya",
    text: "added you to project",
    target: "Onboarding Revamp",
    time: "3 h ago",
  },
  {
    who: "tom",
    text: "completed",
    target: "Authentication with company SSO",
    time: "Yesterday",
  },
  {
    who: "sofia",
    text: "changed the due date of",
    target: "Write launch announcement",
    time: "Yesterday",
  },
];
