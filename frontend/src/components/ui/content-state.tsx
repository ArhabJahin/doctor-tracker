import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function ContentState({ icon: Icon, title, description, action, variant = "empty" }: {
  icon: LucideIcon; title: string; description: string; action?: ReactNode; variant?: "empty" | "error";
}) {
  return (
    <div className="flex min-h-[230px] flex-col items-center justify-center gap-4 px-5 py-9 text-center sm:min-h-[265px]">
      <div className={cn("grid size-[62px] place-items-center rounded-2xl", variant === "error" ? "bg-destructive/10 text-destructive" : "bg-accent text-accent-foreground")}>
        <Icon aria-hidden="true" className="size-7" strokeWidth={1.7} />
      </div>
      <div className="flex max-w-sm flex-col gap-1.5">
        <h2 className="text-xl leading-tight font-semibold tracking-tight sm:text-[23px]">{title}</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  );
}
