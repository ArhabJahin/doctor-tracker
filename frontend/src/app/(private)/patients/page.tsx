import type { Metadata } from "next";

import { requireAdminSession } from "@/features/auth/server-session";
import { PatientsDirectory } from "@/features/records/patients-directory";

export const metadata: Metadata = { title: "Patients | Doctor Tracker" };

export default async function PatientsPage() {
  await requireAdminSession();
  return <PatientsDirectory />;
}
