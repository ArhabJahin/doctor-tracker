import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { requireAdminSession } from "@/features/auth/server-session";
import { DoctorDetails } from "@/features/records/doctor-details";

export const metadata: Metadata = { title: "Doctor details | Doctor Tracker" };

export default async function DoctorDetailsPage({ params }: { params: Promise<{ doctorId: string }> }) {
  await requireAdminSession();
  const { doctorId } = await params;
  if (!/^[a-f\d]{24}$/iu.test(doctorId)) notFound();

  return <DoctorDetails key={doctorId} doctorId={doctorId.toLowerCase()} />;
}
