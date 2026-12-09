"use client";

import { useQuery } from "@tanstack/react-query";
import { CircleAlert, Stethoscope, UsersRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ContentState } from "@/components/ui/content-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/ui/stat-card";
import { apiErrorMessage } from "@/lib/api-client";

import { recordKeys } from "./record-queries";
import { getDoctors, getPatients } from "./records-api";

export function DashboardTotals() {
  const totals = useQuery({ queryKey: recordKeys.dashboard, queryFn: async ({ signal }) => {
    const query = new URLSearchParams({ limit: "1" });
    const [doctors, patients] = await Promise.all([getDoctors(query, signal), getPatients(query, signal)]);
    return { doctors: doctors.pagination.total, patients: patients.pagination.total };
  } });

  if (totals.isPending) return <DashboardTotalsLoading />;
  if (totals.isError) return <Card><ContentState variant="error" icon={CircleAlert} title="Could not load record totals"
    description={apiErrorMessage(totals.error, "Try again to reload the dashboard.")}
    action={<Button type="button" onClick={() => void totals.refetch()} disabled={totals.isFetching}>Try again</Button>}
  /></Card>;

  return (
    <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
      <StatCard label="Doctors" value={totals.data.doctors} icon={Stethoscope} href="/doctors" />
      <StatCard label="Patients" value={totals.data.patients} icon={UsersRound} href="/patients" tone="blue" />
    </div>
  );
}

export function DashboardTotalsLoading() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 sm:gap-5" aria-busy="true">
      {["Doctors", "Patients"].map((label) => <Card key={label} aria-label={`Loading ${label.toLowerCase()} total`} className="flex min-h-36 flex-col gap-4 p-6"><Skeleton className="h-10 w-32" /><Skeleton className="h-9 w-20" /></Card>)}
      <p role="status" className="sr-only">Loading record totals…</p>
    </div>
  );
}
