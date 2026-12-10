import { UsersRound } from "lucide-react";

import { Card } from "@/components/ui/card";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Skeleton } from "@/components/ui/skeleton";
import { RecordDate } from "@/features/records/record-date";

import type { Analytics } from "./analytics-api";

const columns: Column<Analytics["recentPatients"][number]>[] = [
  { key: "name", title: "Patient", className: "min-w-32", cell: ({ name }) => name },
  { key: "doctor", title: "Assigned doctor", cell: ({ doctorName }) => doctorName ?? "Doctor unavailable" },
  { key: "date", title: "Registered", cell: ({ createdAt }) => <RecordDate value={createdAt} /> },
];

export function RecentPatients({ rows }: { rows?: Analytics["recentPatients"] }) {
  return (
    <Card aria-labelledby="analytics-recent-patients" className="overflow-hidden">
      <header className="px-4 pt-5 pb-4 sm:px-5">
        <h2 id="analytics-recent-patients" className="text-[17px] font-semibold tracking-tight sm:text-lg">Recent patients</h2>
        <p className="mt-1 text-sm text-muted-foreground">Latest registrations in the selected period</p>
      </header>
      {rows ? <DataTable label="Recent patients" columns={columns} rows={rows} tableClassName="min-w-[440px]" empty={
        <div className="flex min-h-32 flex-col items-center justify-center gap-3 border-t p-4 text-center">
          <UsersRound aria-hidden="true" className="size-6 text-muted-foreground" />
          <p className="text-sm font-semibold">No registrations in this period</p>
        </div>
      } /> : <div className="grid gap-3 border-t p-4 sm:p-5">{[0, 1, 2].map((index) => <Skeleton key={index} className="h-8 w-full" />)}</div>}
    </Card>
  );
}
