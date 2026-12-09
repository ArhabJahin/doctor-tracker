"use client";

import { UsersRound } from "lucide-react";
import Link from "next/link";

import type { Column } from "@/components/ui/data-table";

import { Directory } from "./directory";
import { patientFilters } from "./directory-query";
import { PatientDelete } from "./patient-delete";
import { PatientForm } from "./patient-form";
import { RecordDate } from "./record-date";
import { recordKeys, useRecordList } from "./record-queries";
import { getPatients, type PatientRecord } from "./records-api";
import { useDirectory } from "./use-directory";

export const patientColumns: Column<PatientRecord>[] = [
  { key: "name", title: "Name", className: "min-w-36", cell: ({ name }) => name },
  { key: "age", title: "Age", cell: ({ age }) => <span className="tabular-nums">{age}</span> },
  { key: "gender", title: "Gender", cell: ({ gender }) => <span className="capitalize">{gender}</span> },
  { key: "condition", title: "Condition", cell: ({ condition }) => condition },
];

export const registrationColumn: Column<PatientRecord> = {
  key: "createdAt", title: "Registered", cell: ({ createdAt }) => <RecordDate value={createdAt} />,
};

const columns: Column<PatientRecord>[] = [
  ...patientColumns,
  { key: "doctor", title: "Assigned doctor", cell: ({ doctorId, doctorName }) => doctorName ? (
    <Link href={`/doctors/${doctorId}`} prefetch={false} className="font-medium text-primary-action underline-offset-4 hover:underline">{doctorName}</Link>
  ) : <span className="text-muted-foreground">Doctor unavailable</span> },
  registrationColumn,
  { key: "actions", title: "Actions", cell: (patient) => <div className="flex items-center gap-1"><PatientForm patient={patient} /><PatientDelete patient={patient} /></div> },
];

export function PatientsDirectory() {
  const state = useDirectory("/patients", patientFilters, true);
  const results = useRecordList(recordKeys.patients, state.query, getPatients);

  return <Directory title="Patients" description="Browse your patient directory." icon={UsersRound} columns={columns} filters={patientFilters} state={state} results={results} />;
}
