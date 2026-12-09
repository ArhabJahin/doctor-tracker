"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useId, useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { apiErrorMessage } from "@/lib/api-client";

import { RecordFormDialog, RecordInput } from "./record-form-dialog";
import { refreshDoctors } from "./record-queries";
import { doctorSchema, type DoctorInput } from "./record-validation";
import { createDoctor } from "./records-api";

const fields = [
  { name: "name", label: "Full name", type: "text", maxLength: 120, className: "sm:col-span-2" },
  { name: "specialization", label: "Specialization", type: "text", maxLength: 120 },
  { name: "hospital", label: "Hospital", type: "text", maxLength: 160 },
  { name: "phone", label: "Phone", type: "tel", maxLength: 60 },
  { name: "email", label: "Email", type: "email", maxLength: 254 },
] as const;

export function DoctorForm() {
  const [open, setOpen] = useState(false);
  const id = useId();
  const client = useQueryClient();
  const notify = useToast();
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm<DoctorInput>({
    resolver: zodResolver(doctorSchema),
    defaultValues: { name: "", specialization: "", hospital: "", phone: "", email: "" },
  });
  const mutation = useMutation({ mutationFn: createDoctor });

  async function save(input: DoctorInput) {
    try {
      await mutation.mutateAsync(input);
      setOpen(false);
      reset();
      refreshDoctors(client);
      notify({ variant: "success", title: "Doctor added" });
    } catch (error) {
      const message = apiErrorMessage(error, "Could not add the doctor. Try again.");
      setError("root", { message });
      notify({ variant: "error", title: "Doctor could not be added", description: message });
    }
  }

  return (
    <RecordFormDialog
      title="Add doctor" description="Enter the doctor’s practice and contact information."
      trigger={<Button type="button"><Plus aria-hidden="true" />Add doctor</Button>}
      open={open} onOpenChange={(next) => { if (next) reset(); setOpen(next); }}
      onSubmit={handleSubmit(save)} busy={isSubmitting} submitLabel="Add doctor" error={errors.root?.message}
    >
      {fields.map(({ name, ...field }) => <RecordInput {...field} key={name} id={`${id}-${name}`} required error={errors[name]?.message} {...register(name)} />)}
    </RecordFormDialog>
  );
}
