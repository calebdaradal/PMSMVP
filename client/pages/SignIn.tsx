import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Clock, Loader2, TriangleAlert, UserX } from "lucide-react";
import { Button } from "@/components/ui/button";

type Notice = "cancelled" | "expired" | "denied" | null;

function MicrosoftMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 21 21" className={className} aria-hidden>
      <rect x="1" y="1" width="9" height="9" fill="#f25022" />
      <rect x="11" y="1" width="9" height="9" fill="#7fba00" />
      <rect x="1" y="11" width="9" height="9" fill="#00a4ef" />
      <rect x="11" y="11" width="9" height="9" fill="#ffb900" />
    </svg>
  );
}

const noticeCopy = {
  cancelled: {
    icon: TriangleAlert,
    tone: "border-amber-200 bg-amber-50 text-amber-900",
    title: "Sign-in was cancelled",
    body: "No problem. Nothing was changed. Try again whenever you're ready.",
  },
  expired: {
    icon: Clock,
    tone: "border-border bg-secondary/60 text-foreground",
    title: "Your session expired",
    body: "For your security, you were signed out. Sign in again to pick up where you left off.",
  },
  denied: {
    icon: UserX,
    tone: "border-red-200 bg-red-50 text-red-900",
    title: "Your account doesn't have access yet",
    body: "This Microsoft account hasn't been added to Tandem. Ask your workspace admin (admin@company.com) to give you access.",
  },
} as const;

export default function SignIn() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const initial = params.get("state");
  const [notice, setNotice] = useState<Notice>(
    initial === "cancelled" || initial === "expired" || initial === "denied"
      ? initial
      : null,
  );
  const [redirecting, setRedirecting] = useState(false);
  const [help, setHelp] = useState(false);
  const timer = useRef<number>();

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const start = () => {
    if (redirecting) return;
    setNotice(null);
    setRedirecting(true);
    timer.current = window.setTimeout(() => navigate("/"), 1600);
  };

  const n = notice ? noticeCopy[notice] : null;

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-primary p-12 text-primary-foreground lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-foreground/15">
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
          <span className="text-xl font-bold tracking-tight">Tandem</span>
        </div>
        <div className="max-w-md">
          <h2 className="text-4xl font-bold leading-tight tracking-tight">
            Project work, in one place.
          </h2>
          <p className="mt-4 text-lg text-primary-foreground/80">
            Plan projects, assign tasks and keep every deadline in view,
            together with your team.
          </p>
        </div>
        <p className="text-sm text-primary-foreground/60">
          Internal tool for company staff
        </p>
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-primary-foreground/10"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -bottom-32 right-10 h-72 w-72 rounded-full bg-primary-foreground/5"
          aria-hidden
        />
      </aside>

      <main className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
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
            <span className="text-xl font-bold tracking-tight">Tandem</span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight">Sign in</h1>
          <p className="mt-2 text-muted-foreground">
            Project work, in one place.
          </p>

          {n && (
            <div
              role="alert"
              className={`mt-6 flex items-start gap-3 rounded-xl border p-4 ${n.tone}`}
            >
              <n.icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
              <div>
                <p className="text-sm font-semibold">{n.title}</p>
                <p className="mt-1 text-sm opacity-90">{n.body}</p>
              </div>
            </div>
          )}

          <div className="mt-6 space-y-3">
            <Button
              onClick={start}
              disabled={redirecting}
              aria-busy={redirecting}
              variant="outline"
              className="h-12 w-full justify-center gap-3 bg-card text-base font-semibold shadow-sm"
            >
              {redirecting ? (
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
              ) : (
                <MicrosoftMark className="h-5 w-5" />
              )}
              {redirecting
                ? "Redirecting to Microsoft…"
                : notice === "cancelled"
                  ? "Try again"
                  : "Continue with Microsoft"}
            </Button>
            <p className="text-center text-sm text-muted-foreground" aria-live="polite">
              {redirecting
                ? "Hang tight, this only takes a moment."
                : "Use your company Microsoft account."}
            </p>
          </div>

          {notice === "denied" && (
            <Button
              variant="ghost"
              className="mt-3 w-full"
              onClick={() => setNotice(null)}
            >
              Sign out and try another account
            </Button>
          )}

          <div className="mt-8 border-t border-border pt-5 text-center">
            <button
              onClick={() => setHelp((h) => !h)}
              aria-expanded={help}
              className="text-sm font-semibold text-primary underline-offset-2 hover:underline"
            >
              Having trouble signing in?
            </button>
            {help && (
              <div className="mt-3 rounded-xl bg-secondary/60 p-4 text-left text-sm text-muted-foreground">
                <ul className="list-disc space-y-1.5 pl-4">
                  <li>Make sure you use your company email address.</li>
                  <li>Allow pop-ups for this site if the Microsoft window doesn't open.</li>
                  <li>
                    Still stuck? Contact your workspace admin at{" "}
                    <span className="font-medium text-foreground">
                      admin@company.com
                    </span>
                    .
                  </li>
                </ul>
              </div>
            )}
          </div>

          <p className="mt-8 text-center text-xs text-muted-foreground">
            <Link to="/" className="underline-offset-2 hover:underline">
              Skip to the app (demo)
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
