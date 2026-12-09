"use client";

import { SlidersHorizontal, X } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "./button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "./dialog";

export function FilterDialog({ title, count, children, open, onOpenChange }: {
  title: string; count: number; children: ReactNode; open: boolean; onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" aria-label={count ? `Filters, ${count} active` : "Filters"}>
          <SlidersHorizontal aria-hidden="true" data-icon="inline-start" />
          Filters
          {count > 0 && <span aria-hidden="true" className="grid min-w-5 place-items-center rounded-full bg-accent px-1 text-xs text-accent-foreground">{count}</span>}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <div className="flex items-center justify-between gap-4 border-b px-5 py-3">
          <DialogTitle className="text-lg leading-tight font-semibold tracking-tight">{title}</DialogTitle>
          <DialogDescription className="sr-only">Choose which records to include in the directory.</DialogDescription>
          <DialogClose asChild><Button type="button" variant="ghost" size="icon" aria-label="Close filters"><X aria-hidden="true" /></Button></DialogClose>
        </div>
        {children}
      </DialogContent>
    </Dialog>
  );
}
