"use client";

import { useQuery } from "@tanstack/react-query";
import { Hospital, Mail, Phone, Stethoscope, UsersRound } from "lucide-react";
import Link from "next/link";

import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ContentState } from "@/components/ui/content-state";
import type { Column } from "@/components/ui/data-table";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError, apiErrorMessage } from "@/lib/api-client";

import { Directory } from "./directory";
import { PatientDelete } from "./patient-delete";
import { PatientForm } from "./patient-form";
import { patientColumns, registrationColumn } from "./patients-directory";
import { recordKeys, useRecordList } from "./record-queries";
import { getDoctor, getDoctorPatients, type PatientRecord } from "./records-api";
import { useDirectory } from "./use-directory";

const columns: Column<PatientRecord>[] = [
  ...patientColumns,
  { key: "phone", title: "Phone", cell: ({ phone }) => phone },
  registrationColumn,
  { key: "actions", title: "Actions", cell: (patient) => <PatientDelete patient={patient} nested /> },
];

export function DoctorDetails({ doctorId }: { doctorId: string }) {
  const state = useDirectory(`/doctors/${doctorId}`, [], true);
  const profile = useQuery({ queryKey: recordKeys.doctor(doctorId), queryFn: ({ signal }) => getDoctor(doctorId, signal) });
  const patients = useRecordList(recordKeys.doctorPatients(doctorId), state.query, (query, signal) => getDoctorPatients(doctorId, query, signal));

  if (profile.isPending) return <DoctorDetailsLoading />;
  if (profile.isError) {
    const missing = profile.error instanceof ApiError && profile.error.status === 404;
    return <Card><ContentState variant="error" icon={Stethoscope} title={missing ? "Doctor not found" : "Could not load doctor"}
      description={missing ? "Return to the directory to find a doctor." : apiErrorMessage(profile.error, "Try again to reload the doctor’s profile.")}
      action={missing ? <Link href="/doctors" className={buttonVariants({ variant: "outline" })}>Back to doctors</Link> : <Button type="button" onClick={() => void profile.refetch()} disabled={profile.isFetching}>Try again</Button>}
    /></Card>;
  }

  const doctor = profile.data;
  const details = [
    { label: "Hospital", value: doctor.hospital, icon: Hospital },
    { label: "Phone", value: doctor.phone, icon: Phone },
    { label: "Email", value: doctor.email, icon: Mail },
    { label: "Total patients", value: doctor.patientCount.toLocaleString("en"), icon: UsersRound },
  ];

  return (
    <div className="page-enter flex flex-col gap-8">
      <PageHeader title={doctor.name} description={doctor.specialization} />
      <Card aria-labelledby="profile-details" className="p-5 sm:p-6">
        <h2 id="profile-details" className="text-base font-semibold tracking-tight">Doctor profile</h2>
        <dl className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {details.map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex min-w-0 items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-md bg-accent text-accent-foreground"><Icon aria-hidden="true" className="size-[18px]" /></span>
              <div className="min-w-0">
                <dt className="text-xs leading-5 font-medium text-muted-foreground">{label}</dt>
                <dd className="text-sm leading-5 font-semibold [overflow-wrap:anywhere]">{value}</dd>
              </div>
            </div>
          ))}
        </dl>
      </Card>
      <Directory title="Patients" description="Patients assigned to this doctor." level={2} icon={UsersRound} columns={columns} filters={[]} state={state} results={patients} actions={<PatientForm doctorId={doctor.id} doctorName={doctor.name} />} />
    </div>
  );
}

export function DoctorDetailsLoading() {
  return <div aria-busy="true" className="flex flex-col gap-6">
    <p role="status" className="sr-only">Loading doctor profile…</p>
    <Skeleton className="h-10 w-64 max-w-full" />
    <Card className="grid grid-cols-2 gap-5 p-5 sm:grid-cols-4">{[0, 1, 2, 3].map((item) => <Skeleton key={item} className="h-12" />)}</Card>
    <Card className="grid gap-4 p-5">{[0, 1, 2].map((item) => <Skeleton key={item} className="h-10" />)}</Card>
  </div>;
}
