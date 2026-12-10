import type { Metadata } from "next";

import { requireAdminSession } from "@/features/auth/server-session";
import { DashboardOverview } from "@/features/dashboard/dashboard-overview";

export const metadata: Metadata = { title: "Dashboard | Doctor Tracker" };

export default async function DashboardPage() {
  await requireAdminSession();
  return <DashboardOverview today={new Date().toISOString().slice(0, 10)} />;
}
