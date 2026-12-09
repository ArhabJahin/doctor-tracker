import { PageHeader } from "@/components/ui/page-header";
import { DashboardTotalsLoading } from "@/features/records/dashboard-totals";

export default function Loading() {
  return (
    <div className="flex flex-col gap-6 sm:gap-7" aria-busy="true">
      <PageHeader title="Dashboard" description="Overview of your doctor and patient records." />
      <DashboardTotalsLoading />
    </div>
  );
}
