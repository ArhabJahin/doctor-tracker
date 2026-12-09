import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

import { cn } from "@/lib/utils";

import { buttonVariants } from "./button";

export type PageInfo = { page: number; limit: number; total: number; hasNextPage: boolean };

export function Pagination({ info, shown, hrefFor, onPageChange, pending }: {
  info: PageInfo; shown: number; hrefFor: (page: number) => string; onPageChange: (page: number) => void; pending?: boolean;
}) {
  const { page, limit, total, hasNextPage } = info;
  const offset = (page - 1) * limit;
  const range = shown === 1 ? String(offset + 1) : `${offset + 1}–${offset + shown}`;
  const summary = shown ? `${range} of ${total} ${total === 1 ? "record" : "records"}` : `${total} records`;
  const style = buttonVariants({ variant: "outline" });

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t px-4 py-3 sm:px-5">
      <p aria-live="polite" className="text-sm font-medium text-secondary-strong tabular-nums">{pending ? "Loading page…" : summary}</p>
      <div className="ml-auto flex items-center gap-2">
        {!pending && page > 1 ? (
          <Link href={hrefFor(page - 1)} onNavigate={(event) => { event.preventDefault(); onPageChange(page - 1); }} prefetch={false} className={style} aria-label="Previous page"><ChevronLeft aria-hidden="true" /><span className="hidden sm:inline">Previous</span></Link>
        ) : <span className={cn(style, "pointer-events-none border-transparent bg-muted px-3 text-muted-foreground")} aria-disabled="true"><ChevronLeft aria-hidden="true" /><span className="hidden sm:inline">Previous</span><span className="sr-only sm:hidden">Previous page</span></span>}
        {!pending && hasNextPage ? (
          <Link href={hrefFor(page + 1)} onNavigate={(event) => { event.preventDefault(); onPageChange(page + 1); }} prefetch={false} className={style} aria-label="Next page"><span className="hidden sm:inline">Next</span><ChevronRight aria-hidden="true" /></Link>
        ) : <span className={cn(style, "pointer-events-none border-transparent bg-muted px-3 text-muted-foreground")} aria-disabled="true"><span className="hidden sm:inline">Next</span><span className="sr-only sm:hidden">Next page</span><ChevronRight aria-hidden="true" /></span>}
      </div>
    </nav>
  );
}
