import { ArrowUpRight, type LucideIcon } from "lucide-react";
import Link from "next/link";

import { cn } from "@/lib/utils";

import { Card } from "./card";

type Props = { label: string; value: number | string; icon: LucideIcon; href?: string; tone?: "teal" | "blue" };

export function StatCard({ label, value, icon: Icon, href, tone = "teal" }: Props) {
  return (
    <Card className="overflow-hidden">
      <div className="group relative flex min-h-36 flex-col gap-4 p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <span className={cn("grid size-10 shrink-0 place-items-center rounded-[10px]", tone === "blue" ? "bg-analytics-muted text-analytics" : "bg-accent text-accent-foreground")}>
            <Icon aria-hidden="true" className="size-[19px]" />
          </span>
          <h2 className="text-sm font-semibold text-secondary-strong">{label}</h2>
        </div>
        <p className="text-4xl leading-none font-semibold tracking-[-0.05em] tabular-nums">{value}</p>
        {href && (
          <Link href={href} aria-label={`Open ${label.toLowerCase()} directory`} className="absolute inset-0 rounded-xl transition-colors hover:bg-primary/5 focus-visible:outline-offset-[-3px] motion-reduce:transition-none">
            <ArrowUpRight aria-hidden="true" className="absolute top-6 right-6 size-[18px] text-muted-foreground group-hover:text-primary-action" />
          </Link>
        )}
      </div>
    </Card>
  );
}
