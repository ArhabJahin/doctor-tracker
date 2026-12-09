"use client";

import { ArrowRight, Stethoscope } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import type { Column } from "@/components/ui/data-table";

import { Directory } from "./directory";
import { doctorFilters } from "./directory-query";
import { DoctorForm } from "./doctor-form";
import { RecordDate } from "./record-date";
import { recordKeys, useRecordList } from "./record-queries";
import { getDoctors, type DoctorRecord } from "./records-api";
import { useDirectory } from "./use-directory";

const columns: Column<DoctorRecord>[] = [
  { key: "name", title: "Name", className: "min-w-36", cell: ({ name }) => name },
  { key: "specialization", title: "Specialization", cell: ({ specialization }) => specialization },
  { key: "hospital", title: "Hospital", cell: ({ hospital }) => hospital },
  { key: "contact", title: "Contact", cell: ({ email, phone }) => <div className="flex flex-col gap-1"><span>{email}</span><span className="text-xs">{phone}</span></div> },
  { key: "count", title: "Patients", cell: ({ patientCount }) => <span className="tabular-nums">{patientCount}</span> },
  { key: "createdAt", title: "Created", cell: ({ createdAt }) => <RecordDate value={createdAt} /> },
  { key: "actions", title: "Actions", cell: ({ id, name }) => (
    <Link href={`/doctors/${id}`} prefetch={false} className={buttonVariants({ variant: "ghost" })} aria-label={`View details for ${name}`}>View details<ArrowRight aria-hidden="true" /></Link>
  ) },
];

export function DoctorsDirectory() {
  const state = useDirectory("/doctors", doctorFilters);
  const results = useRecordList(recordKeys.doctors, state.query, getDoctors);

  return <Directory title="Doctors" description="Browse your doctor directory." icon={Stethoscope} columns={columns} filters={doctorFilters} state={state} results={results} actions={<DoctorForm />} />;
}
