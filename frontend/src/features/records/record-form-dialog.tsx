"use client";

import { X } from "lucide-react";
import { useRef, type ComponentProps, type FormEvent, type ReactElement, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

type Props = {
  title: string;
  description: string;
  trigger: ReactElement;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  busy: boolean;
  submitLabel: string;
  error?: string;
  children: ReactNode;
};

export function RecordFormDialog({ title, description, trigger, open, onOpenChange, onSubmit, busy, submitLabel, error, children }: Props) {
  const submitting = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    try {
      await onSubmit(event);
    } finally {
      submitting.current = false;
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!busy && !submitting.current) onOpenChange(next); }}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <div className="flex items-start justify-between gap-4 border-b px-5 py-4">
          <div className="min-w-0 py-1">
            <DialogTitle className="text-lg font-semibold tracking-tight">{title}</DialogTitle>
            <DialogDescription className="mt-1 text-sm text-muted-foreground">{description}</DialogDescription>
          </div>
          <DialogClose asChild><Button type="button" size="icon" variant="ghost" aria-label="Close form" disabled={busy}><X aria-hidden="true" /></Button></DialogClose>
        </div>
        <form noValidate onSubmit={submit} className="flex flex-col gap-5 p-5" aria-busy={busy}>
          <fieldset disabled={busy} className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">{children}</fieldset>
          {error && <FieldError>{error}</FieldError>}
          <div className="flex flex-wrap justify-end gap-2 border-t pt-4">
            <DialogClose asChild><Button type="button" variant="outline" disabled={busy}>Cancel</Button></DialogClose>
            <Button type="submit" disabled={busy}>{busy ? "Saving…" : submitLabel}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function RecordInput({ id, label, error, className, ...props }: ComponentProps<typeof Input> & { id: string; label: string; error?: string }) {
  return (
    <Field data-invalid={Boolean(error)} className={className}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input {...props} id={id} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} />
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </Field>
  );
}
