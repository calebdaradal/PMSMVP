import { Link, useLocation } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const names: Record<string, string> = {
  "/projects": "Projects",
  "/my-tasks": "My Tasks",
  "/notifications": "Notifications",
  "/administration": "Administration",
  "/settings": "Settings",
};

export default function Placeholder() {
  const { pathname } = useLocation();
  const name = names[pathname] ?? "This page";

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center text-center">
      <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
        <Sparkles className="h-6 w-6" aria-hidden />
      </span>
      <h1 className="text-2xl font-bold tracking-tight">{name}</h1>
      <p className="mt-2 text-muted-foreground">
        This page is not designed yet. Keep prompting to fill in its contents
        whenever you are ready.
      </p>
      <Button asChild variant="outline" className="mt-6">
        <Link to="/">Back to dashboard</Link>
      </Button>
    </div>
  );
}
