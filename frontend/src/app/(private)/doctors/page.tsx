import type { Metadata } from "next";

import { requireAdminSession } from "@/features/auth/server-session";
import { DoctorsDirectory } from "@/features/records/doctors-directory";

export const metadata: Metadata = { title: "Doctors | Doctor Tracker" };

export default async function DoctorsPage() {
  await requireAdminSession();
  return <DoctorsDirectory />;
}
