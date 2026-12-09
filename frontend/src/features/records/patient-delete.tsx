"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { apiErrorMessage } from "@/lib/api-client";

import { refreshPatients } from "./record-queries";
import { removePatient, type PatientRecord } from "./records-api";

export function PatientDelete({ patient, nested = false }: { patient: PatientRecord; nested?: boolean }) {
  const notify = useToast();
  const client = useQueryClient();
  const mutation = useMutation({ mutationFn: () => removePatient(patient.id, nested ? patient.doctorId : undefined) });

  async function confirm() {
    try {
      await mutation.mutateAsync();
      refreshPatients(client, patient.doctorId);
      notify({ variant: "success", title: "Patient deleted" });
    } catch (error) {
      notify({ variant: "error", title: "Patient could not be deleted", description: apiErrorMessage(error, "Try again to delete the patient.") });
      throw error;
    }
  }

  return <ConfirmDialog trigger={
    <Button type="button" variant="ghost" size="icon" aria-label={`Delete ${patient.name}`} title="Delete patient" className="text-destructive hover:bg-destructive/10 hover:text-destructive"><Trash2 aria-hidden="true" /></Button>
  } title="Delete patient?" description={`This permanently deletes the record for ${patient.name}.`} confirmLabel="Delete patient" destructive onConfirm={confirm} />;
}
