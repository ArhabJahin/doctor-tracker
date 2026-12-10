"use client";

import { Activity, BarChart3, HeartPulse, Stethoscope, type LucideIcon } from "lucide-react";
import dynamic from "next/dynamic";
import type { ReactNode } from "react";

import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

import type { Analytics } from "./analytics-api";

const RegistrationPlot = dynamic(() => import("./chart-plots").then((module) => module.RegistrationPlot), { ssr: false, loading: PlotSkeleton });
const DoctorBreakdownPlot = dynamic(() => import("./chart-plots").then((module) => module.DoctorBreakdownPlot), { ssr: false, loading: PlotSkeleton });
const ConditionsBreakdownPlot = dynamic(() => import("./chart-plots").then((module) => module.ConditionsBreakdownPlot), { ssr: false, loading: PlotSkeleton });

const number = new Intl.NumberFormat("en");
const gridClassName = "grid min-w-0 gap-4 lg:grid-cols-2 xl:gap-5";
const trendHeight = "h-[224px] sm:h-[248px]";
const breakdownHeight = "h-[344px] sm:h-[272px]";

function PlotSkeleton() {
  return <Skeleton className="h-full w-full rounded-lg bg-muted" />;
}

function ChartFrame({ id, title, description, legend, height, children }: {
  id: string; title: string; description?: string; legend?: ReactNode; height: string; children: ReactNode;
}) {
  return (
    <Card aria-labelledby={id} className="flex min-w-0 flex-col gap-4 px-4 pt-5 pb-4 sm:px-5">
      <header className="flex min-h-[48px] flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <h2 id={id} className="text-[17px] leading-tight font-semibold tracking-tight sm:text-lg">{title}</h2>
          {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
        </div>
        {legend}
      </header>
      <div className={cn("relative min-w-0", height)}>{children}</div>
    </Card>
  );
}

function EmptyPlot({ icon: Icon, title }: { icon: LucideIcon; title: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 px-3 text-center">
      <span className="grid size-12 place-items-center rounded-xl bg-muted text-secondary-strong"><Icon aria-hidden="true" className="size-6" strokeWidth={1.65} /></span>
      <p className="text-sm font-semibold">{title}</p>
      <p className="text-sm text-muted-foreground">Choose a different date range.</p>
    </div>
  );
}

function TrendPanel({ series, kind, count }: { series: Analytics["trends"]; kind: "patients" | "doctors"; count: number }) {
  const patient = kind === "patients";
  const singular = patient ? "patient" : "doctor";
  const label = patient ? "Patients" : "Doctors";
  const title = patient ? "Patient registrations" : "Doctor registrations";
  return (
    <ChartFrame id={`analytics-${kind}-trend`} title={title} description="Daily registrations · UTC" height={trendHeight}
      legend={<span className="flex items-center gap-2 text-sm text-secondary-strong"><span aria-hidden="true" className={cn("size-2.5 rounded-sm", patient ? "bg-analytics" : "bg-primary-action")} />{label}</span>}>
      {count ? (
        <>
          <p className="sr-only">{number.format(count)} {singular} {count === 1 ? "registration" : "registrations"} across {series.length} UTC calendar {series.length === 1 ? "day" : "days"}. Dates without registrations have a value of zero.</p>
          <RegistrationPlot series={series} kind={kind} />
        </>
      ) : <EmptyPlot icon={patient ? Activity : Stethoscope} title={`No ${singular} registrations in this period`} />}
    </ChartFrame>
  );
}

export function DashboardCharts({ analytics }: { analytics: Analytics }) {
  const { period, trends, topDoctors, conditions } = analytics;
  return (
    <div className={gridClassName}>
      <TrendPanel kind="patients" series={trends} count={period.newPatients} />
      <TrendPanel kind="doctors" series={trends} count={period.newDoctors} />
      <ChartFrame id="analytics-doctor-counts" title="Patients per doctor" description={`Top ${topDoctors.limit} by registrations in the selected period`} height={breakdownHeight}>
        {topDoctors.rows.length ? (
          <>
            <ol className="sr-only">{topDoctors.rows.map((doctor) => <li key={doctor.doctorId}>{doctor.name ?? "Doctor unavailable"}, {number.format(doctor.count)} {doctor.count === 1 ? "patient" : "patients"}</li>)}</ol>
            <DoctorBreakdownPlot rows={topDoctors.rows} />
          </>
        ) : <EmptyPlot icon={BarChart3} title="No patient registrations to group by doctor" />}
      </ChartFrame>
      <ChartFrame id="analytics-condition-counts" title="Patient conditions" description="Distribution for the selected period" height={breakdownHeight}>
        {conditions.length ? <ConditionsBreakdownPlot rows={conditions} /> : <EmptyPlot icon={HeartPulse} title="No condition data in this period" />}
      </ChartFrame>
    </div>
  );
}

export function DashboardChartsSkeleton() {
  return <div className={gridClassName}>
    {["Patient registrations", "Doctor registrations", "Patients per doctor", "Patient conditions"].map((title, index) => (
      <ChartFrame key={title} id={`analytics-placeholder-${index}`} title={title} height={index < 2 ? trendHeight : breakdownHeight}><PlotSkeleton /></ChartFrame>
    ))}
  </div>;
}
