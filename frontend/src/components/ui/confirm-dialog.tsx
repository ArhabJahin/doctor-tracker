"use client";

import { AlertDialog } from "radix-ui";
import { useRef, useState, type ReactElement } from "react";

import { Button } from "./button";
import { dialogBackdrop, dialogPanel } from "./dialog";
import { cn } from "@/lib/utils";

type Props = {
  trigger: ReactElement;
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => Promise<void> | void;
  destructive?: boolean;
};

export function ConfirmDialog({ trigger, title, description, confirmLabel, onConfirm, destructive }: Props) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const confirming = useRef(false);

  async function confirm() {
    if (confirming.current) return;
    confirming.current = true;
    setBusy(true);
    setFailed(false);
    try {
      await onConfirm();
      setOpen(false);
    } catch {
      setFailed(true);
    } finally {
      confirming.current = false;
      setBusy(false);
    }
  }

  return (
    <AlertDialog.Root open={open} onOpenChange={(next) => {
      if (!busy) {
        setOpen(next);
        setFailed(false);
      }
    }}>
      <AlertDialog.Trigger asChild>{trigger}</AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className={dialogBackdrop} />
        <AlertDialog.Content className={cn(dialogPanel, "p-5 sm:p-6")}>
          <AlertDialog.Title className="text-lg font-semibold tracking-tight">{title}</AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</AlertDialog.Description>
          {failed && <p role="alert" className="mt-4 text-sm text-destructive">The action could not be completed. Try again.</p>}
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <AlertDialog.Cancel asChild><Button type="button" variant="outline" disabled={busy}>Cancel</Button></AlertDialog.Cancel>
            <AlertDialog.Action asChild>
              <Button type="button" variant={destructive ? "destructive" : "default"} disabled={busy} aria-busy={busy} onClick={(event) => {
                event.preventDefault();
                void confirm();
              }}>{busy ? "Working…" : confirmLabel}</Button>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
