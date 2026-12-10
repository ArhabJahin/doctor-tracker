import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { AnalyticsSkeleton } from "@/features/dashboard/dashboard-overview";

export default function Loading() {
  return (
    <div className="flex flex-col gap-6 sm:gap-7" aria-busy="true">
      <PageHeader title="Dashboard" description="Registration trends and patient distribution." actions={<Skeleton className="h-[54px] w-72 max-w-full sm:w-[24rem]" />} />
      <AnalyticsSkeleton />
    </div>
  );
}
