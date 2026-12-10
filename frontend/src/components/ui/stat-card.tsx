import { ArrowUpRight, type LucideIcon } from "lucide-react";
import Link from "next/link";

import { cn } from "@/lib/utils";

import { Card } from "./card";

type Props = { label: string; value: number | string; icon: LucideIcon; href?: string; tone?: "teal" | "blue" };

export function StatCard({ label, value, icon: Icon, href, tone = "teal" }: Props) {
  return (
    <Card className="overflow-hidden shadow-none">
      <div className="group relative flex min-h-[96px] items-center gap-3 px-4 py-4 sm:gap-3.5 sm:px-5">
        <span className={cn("grid size-10 shrink-0 place-items-center rounded-[10px]", tone === "blue" ? "bg-analytics-muted text-analytics" : "bg-accent text-accent-foreground")}>
          <Icon aria-hidden="true" className="size-[19px]" />
        </span>
        <div className={cn("min-w-0", href && "pr-4")}>
          <h3 className="text-sm leading-snug font-semibold text-secondary-strong">{label}</h3>
          <p className="mt-1 text-3xl leading-none font-bold tracking-[-0.05em] tabular-nums sm:text-[2.125rem]">{value}</p>
        </div>
        {href && (
          <Link href={href} aria-label={`Open ${label.toLowerCase().replace(/^total /u, "")} directory`} className="absolute inset-0 rounded-xl transition-colors hover:bg-primary/5 focus-visible:outline-offset-[-3px] motion-reduce:transition-none">
            <ArrowUpRight aria-hidden="true" className="absolute top-3.5 right-3.5 size-4 text-muted-foreground group-hover:text-primary-action" />
          </Link>
        )}
      </div>
    </Card>
  );
}
