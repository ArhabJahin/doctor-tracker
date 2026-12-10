"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { CircleAlert, RotateCcw } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ContentState } from "@/components/ui/content-state";
import { PageHeader } from "@/components/ui/page-header";
import { recordKeys } from "@/features/records/record-queries";
import { apiErrorMessage } from "@/lib/api-client";

import { getAnalytics } from "./analytics-api";
import { presetDates, type RangeSelection } from "./analytics-dates";
import { AnalyticsRangeControl } from "./analytics-range-control";
import { DashboardCharts, DashboardChartsSkeleton } from "./dashboard-charts";
import { DashboardMetrics } from "./dashboard-metrics";
import { RecentPatients } from "./recent-patients";

export const dashboardDescription = "Registration trends and patient distribution.";

export function AnalyticsSkeleton() {
  return <div className="flex min-w-0 flex-col gap-4 sm:gap-5" aria-busy="true">
    <p role="status" className="sr-only">Loading dashboard analytics…</p>
    <DashboardMetrics />
    <DashboardChartsSkeleton />
    <RecentPatients />
  </div>;
}

export function DashboardOverview({ today }: { today: string }) {
  const [selection, setSelection] = useState<RangeSelection>(() => ({ preset: 30, dates: presetDates(30, today) }));
  const { dateFrom, dateTo } = selection.dates;
  const query = useQuery({
    queryKey: [...recordKeys.dashboard, "analytics", dateFrom, dateTo],
    queryFn: ({ signal }) => getAnalytics({ dateFrom, dateTo }, signal),
    staleTime: 90_000,
    refetchOnWindowFocus: false,
    placeholderData: keepPreviousData,
  });
  const analytics = query.data;

  return (
    <div className="page-enter flex min-w-0 flex-col gap-6 sm:gap-7">
      <PageHeader title="Dashboard" description={dashboardDescription} actions={<AnalyticsRangeControl selection={selection} onChange={setSelection} />} />
      {query.isPending ? <AnalyticsSkeleton /> : query.isError && !analytics ? (
        <Card><ContentState variant="error" icon={CircleAlert} title="Could not load analytics" description={apiErrorMessage(query.error, "Try again to reload the dashboard.")}
          action={<Button type="button" onClick={() => void query.refetch()} disabled={query.isFetching}><RotateCcw aria-hidden="true" />Try again</Button>} />
        </Card>
      ) : analytics && (
        <div className="flex min-w-0 flex-col gap-4 sm:gap-5" aria-busy={query.isPlaceholderData}>
          {query.isPlaceholderData && <p role="status" className="sr-only">Loading the selected date range…</p>}
          {query.isRefetchError && <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-destructive/25 bg-card px-4 py-2 text-sm">
            <p role="status">Could not refresh analytics. Showing the last loaded results.</p>
            <Button type="button" variant="outline" onClick={() => void query.refetch()} disabled={query.isFetching}>Retry</Button>
          </div>}
          <DashboardMetrics analytics={analytics} />
          <DashboardCharts analytics={analytics} />
          <RecentPatients rows={analytics.recentPatients} />
        </div>
      )}
    </div>
  );
}
