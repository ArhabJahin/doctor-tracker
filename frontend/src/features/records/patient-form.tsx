"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus } from "lucide-react";
import { useId, useState } from "react";
import { useForm, type DefaultValues } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { apiErrorMessage } from "@/lib/api-client";

import { RecordFormDialog, RecordInput } from "./record-form-dialog";
import { refreshPatients } from "./record-queries";
import { genders, patientSchema, type PatientInput } from "./record-validation";
import { addPatient, editPatient, type PatientRecord } from "./records-api";

type Props = { patient: PatientRecord } | { doctorId: string; doctorName: string };

export function PatientForm(props: Props) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const client = useQueryClient();
  const notify = useToast();
  const editing = "patient" in props;
  const doctorId = editing ? props.patient.doctorId : props.doctorId;
  const genderId = `${id}-gender`;
  const title = editing ? "Edit patient" : "Add patient";
  const defaults: DefaultValues<PatientInput> = editing ? {
    name: props.patient.name,
    age: props.patient.age,
    gender: genders.find((gender) => gender === props.patient.gender),
    phone: props.patient.phone,
    condition: props.patient.condition,
  } : { name: "", phone: "", condition: "" };

  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm<PatientInput>({
    resolver: zodResolver(patientSchema),
    defaultValues: defaults,
  });
  const mutation = useMutation({ mutationFn: (input: PatientInput) => editing ? editPatient(props.patient.id, input) : addPatient(doctorId, input) });

  async function save(input: PatientInput) {
    try {
      await mutation.mutateAsync(input);
      setOpen(false);
      refreshPatients(client, doctorId, !editing);
      notify({ variant: "success", title: editing ? "Patient updated" : "Patient added" });
    } catch (error) {
      const message = apiErrorMessage(error, "Could not save the patient. Try again.");
      setError("root", { message });
      notify({ variant: "error", title: "Patient could not be saved", description: message });
    }
  }

  return (
    <RecordFormDialog
      title={title} description={editing ? `Update the record for ${props.patient.name}.` : `Add a patient to ${props.doctorName}’s list.`}
      trigger={editing ? (
        <Button type="button" variant="ghost" size="icon" aria-label={`Edit ${props.patient.name}`} title="Edit patient"><Pencil aria-hidden="true" /></Button>
      ) : <Button type="button"><Plus aria-hidden="true" />Add patient</Button>}
      open={open} onOpenChange={(next) => { if (next) reset(defaults); setOpen(next); }}
      onSubmit={handleSubmit(save)} busy={isSubmitting} submitLabel={editing ? "Save changes" : "Add patient"} error={errors.root?.message}
    >
      <RecordInput id={`${id}-name`} label="Full name" required maxLength={120} className="sm:col-span-2" error={errors.name?.message} {...register("name")} />
      <RecordInput id={`${id}-age`} label="Age" type="number" required min={0} max={130} step={1} error={errors.age?.message} {...register("age", { valueAsNumber: true })} />
      <Field data-invalid={Boolean(errors.gender)}>
        <FieldLabel htmlFor={genderId}>Gender</FieldLabel>
        <select id={genderId} required aria-invalid={Boolean(errors.gender)} aria-describedby={errors.gender ? `${genderId}-error` : undefined} className="h-11 w-full rounded-md border border-input bg-card px-3 text-base aria-invalid:border-destructive sm:text-sm" {...register("gender")}>
          <option value="">Select a gender</option>
          {genders.map((gender) => <option key={gender} value={gender}>{gender.charAt(0).toUpperCase() + gender.slice(1)}</option>)}
        </select>
        {errors.gender && <FieldError id={`${genderId}-error`}>{errors.gender.message}</FieldError>}
      </Field>
      <RecordInput id={`${id}-phone`} label="Phone" type="tel" required maxLength={60} error={errors.phone?.message} {...register("phone")} />
      <RecordInput id={`${id}-condition`} label="Condition" required maxLength={160} error={errors.condition?.message} {...register("condition")} />
    </RecordFormDialog>
  );
}
