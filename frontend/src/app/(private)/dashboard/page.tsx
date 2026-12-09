import type { Metadata } from "next";

import { PageHeader } from "@/components/ui/page-header";
import { requireAdminSession } from "@/features/auth/server-session";
import { DashboardTotals } from "@/features/records/dashboard-totals";

export const metadata: Metadata = { title: "Dashboard | Doctor Tracker" };

export default async function DashboardPage() {
  await requireAdminSession();
  return (
    <div className="page-enter flex flex-col gap-6 sm:gap-7">
      <PageHeader title="Dashboard" description="Overview of your doctor and patient records." />
      <DashboardTotals />
    </div>
  );
}
