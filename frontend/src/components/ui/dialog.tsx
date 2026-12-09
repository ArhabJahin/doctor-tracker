"use client";

import { Dialog as Primitive } from "radix-ui";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

export const Dialog = Primitive.Root;
export const DialogTrigger = Primitive.Trigger;
export const DialogClose = Primitive.Close;
export const DialogTitle = Primitive.Title;
export const DialogDescription = Primitive.Description;

export const dialogBackdrop = "fixed inset-0 z-40 bg-sidebar/45 motion-safe:data-[state=open]:animate-in motion-safe:data-[state=closed]:animate-out motion-safe:fade-in-0 motion-safe:fade-out-0 duration-150";
export const dialogPanel = "fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border bg-card shadow-overlay motion-safe:data-[state=open]:animate-in motion-safe:data-[state=closed]:animate-out motion-safe:fade-in-0 motion-safe:fade-out-0 motion-safe:zoom-in-95 motion-safe:zoom-out-95 duration-150";

export function DialogContent({ className, placement = "center", ...props }: ComponentProps<typeof Primitive.Content> & { placement?: "center" | "sidebar" }) {
  const sidebar = placement === "sidebar";

  return (
    <Primitive.Portal>
      <Primitive.Overlay className={cn(dialogBackdrop, sidebar && "top-16 sm:top-[72px] lg:hidden")} />
      <Primitive.Content
        className={cn(sidebar
          ? "fixed inset-y-0 top-16 left-0 z-50 w-[min(80vw,19rem)] overflow-y-auto bg-sidebar text-white shadow-overlay motion-safe:data-[state=open]:animate-in motion-safe:data-[state=closed]:animate-out motion-safe:slide-in-from-left motion-safe:slide-out-to-left duration-200 sm:top-[72px] lg:hidden"
          : dialogPanel, className)}
        {...props}
      />
    </Primitive.Portal>
  );
}
