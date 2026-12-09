import { Plus } from "lucide-react";

import { cn } from "@/lib/utils";

export function Brand({ sidebar = false, compact = false }: { sidebar?: boolean; compact?: boolean }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <div className={cn("grid shrink-0 place-items-center bg-primary text-white", sidebar ? "size-10 rounded-[10px]" : "size-11 rounded-[11px] lg:size-12 xl:size-14 xl:rounded-[14px]")}>
        <Plus aria-hidden="true" className={cn("size-6", !sidebar && "xl:size-8")} strokeWidth={3.5} />
      </div>
      <div className={cn(compact ? "sr-only" : "min-w-0 whitespace-nowrap")}>
        <p className={cn("leading-tight font-bold tracking-[-0.04em]", sidebar ? "text-[17px] text-white" : "text-[22px] lg:text-[25px] xl:text-[31px]")}>
          Doctor Tracker
        </p>
        {sidebar && <p className="mt-0.5 text-xs font-medium text-sidebar-muted">Administration</p>}
      </div>
    </div>
  );
}
