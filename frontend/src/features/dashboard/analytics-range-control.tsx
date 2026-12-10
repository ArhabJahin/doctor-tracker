"use client";

import { CalendarDays, X } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

import { maxAnalyticsDays, presetDates, rangeError, type RangeSelection } from "./analytics-dates";

const durations = [7, 30, 90] as const;
const segmentStyle = "flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-md px-3 text-sm font-medium whitespace-nowrap text-secondary-strong transition-colors hover:bg-muted hover:text-foreground motion-reduce:transition-none";
const activeStyle = "bg-accent font-semibold text-accent-foreground hover:bg-accent hover:text-accent-foreground";

export function AnalyticsRangeControl({ selection, onChange }: { selection: RangeSelection; onChange: (selection: RangeSelection) => void }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const dates = { dateFrom: String(form.get("dateFrom") ?? ""), dateTo: String(form.get("dateTo") ?? "") };
    const problem = rangeError(dates);
    setError(problem);
    if (problem) return;

    onChange({ preset: "custom", dates });
    setOpen(false);
  }

  return (
    <div role="group" aria-label="Analytics date range" className="grid w-full grid-cols-2 gap-1 rounded-lg border bg-card p-1 shadow-panel sm:flex sm:w-auto">
      {durations.map((days) => (
        <button type="button" key={days} aria-pressed={selection.preset === days} className={cn(segmentStyle, selection.preset === days && activeStyle)}
          onClick={() => onChange({ preset: days, dates: presetDates(days, new Date().toISOString().slice(0, 10)) })}>
          Last {days} days
        </button>
      ))}
      <Dialog open={open} onOpenChange={(next) => { setError(""); setOpen(next); }}>
        <DialogTrigger asChild>
          <button type="button" aria-pressed={selection.preset === "custom"} className={cn(segmentStyle, selection.preset === "custom" && activeStyle)}>
            Custom range <CalendarDays aria-hidden="true" className="size-4 shrink-0" />
          </button>
        </DialogTrigger>
        <DialogContent>
          <div className="flex items-start justify-between gap-4 border-b px-5 py-4">
            <div className="py-1">
              <DialogTitle className="text-lg font-semibold tracking-tight">Custom date range</DialogTitle>
              <DialogDescription className="mt-1 text-sm text-muted-foreground">Choose up to {maxAnalyticsDays} days. Both dates are included in UTC.</DialogDescription>
            </div>
            <DialogClose asChild><Button type="button" variant="ghost" size="icon" aria-label="Close date range"><X aria-hidden="true" /></Button></DialogClose>
          </div>
          <form onSubmit={apply} noValidate className="flex flex-col gap-5 p-5">
            <FieldGroup className="grid gap-4 sm:grid-cols-2">
              <Field className="min-w-0 gap-2" data-invalid={Boolean(error)}>
                <FieldLabel htmlFor="analytics-date-from">Start date</FieldLabel>
                <Input id="analytics-date-from" name="dateFrom" type="date" required defaultValue={selection.dates.dateFrom} aria-invalid={Boolean(error)} aria-describedby={error ? "analytics-date-error" : undefined} />
              </Field>
              <Field className="min-w-0 gap-2" data-invalid={Boolean(error)}>
                <FieldLabel htmlFor="analytics-date-to">End date</FieldLabel>
                <Input id="analytics-date-to" name="dateTo" type="date" required defaultValue={selection.dates.dateTo} aria-invalid={Boolean(error)} aria-describedby={error ? "analytics-date-error" : undefined} />
              </Field>
            </FieldGroup>
            {error && <FieldError id="analytics-date-error">{error}</FieldError>}
            <div className="flex flex-wrap justify-end gap-2 border-t pt-4">
              <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
              <Button type="submit">Apply range</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
