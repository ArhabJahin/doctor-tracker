import { Activity, Stethoscope, UserRoundPlus, UsersRound } from "lucide-react";
import type { ReactNode } from "react";

import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/ui/stat-card";

import type { Analytics } from "./analytics-api";
import { formatRange } from "./analytics-dates";

const count = new Intl.NumberFormat("en");
const average = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });

function formatAverage(value: number) {
  return value > 0 && value < 0.01 ? `<${average.format(0.01)}` : average.format(value);
}

function MetricGroup({ id, title, detail, children }: { id: string; title: string; detail?: ReactNode; children: ReactNode }) {
  return (
    <Card aria-labelledby={id} className="flex flex-col gap-4 p-4 sm:p-5">
      <header>
        <h2 id={id} className="text-[17px] font-semibold tracking-tight sm:text-lg">{title}</h2>
        {detail && <div className="mt-1 min-h-5 text-sm text-muted-foreground">{detail}</div>}
      </header>
      {children}
    </Card>
  );
}

function MetricSkeleton() {
  return (
    <Card className="flex min-h-[96px] items-center gap-3 px-4 py-4 shadow-none sm:gap-3.5 sm:px-5">
      <Skeleton className="size-10 shrink-0 rounded-[10px]" />
      <div className="flex min-w-0 flex-col gap-2">
        <Skeleton className="h-3.5 w-28 max-w-full" />
        <Skeleton className="h-7 w-14" />
      </div>
    </Card>
  );
}

export function DashboardMetrics({ analytics }: { analytics?: Analytics }) {
  const allTime = analytics?.allTime;
  const period = analytics?.period;

  return (
    <>
      <MetricGroup title="All-time overview" id="analytics-all-time">
        <div className="grid gap-3 sm:grid-cols-3">
          {allTime ? <>
            <StatCard label="Total doctors" value={count.format(allTime.totalDoctors)} icon={Stethoscope} href="/doctors" />
            <StatCard label="Total patients" value={count.format(allTime.totalPatients)} icon={UsersRound} href="/patients" tone="blue" />
            <StatCard label="Average patients per doctor" value={formatAverage(allTime.averagePatientsPerDoctor)} icon={Activity} />
          </> : <><MetricSkeleton /><MetricSkeleton /><MetricSkeleton /></>}
        </div>
      </MetricGroup>
      <MetricGroup title="Selected period" id="analytics-selected-period" detail={period ? `${formatRange(period)} · ${period.timezone}` : <Skeleton className="h-4 w-40" />}>
        <div className="grid gap-3 sm:grid-cols-2">
          {period ? <>
            <StatCard label="New doctors" value={count.format(period.newDoctors)} icon={Stethoscope} />
            <StatCard label="New patients" value={count.format(period.newPatients)} icon={UserRoundPlus} tone="blue" />
          </> : <><MetricSkeleton /><MetricSkeleton /></>}
        </div>
      </MetricGroup>
    </>
  );
}
