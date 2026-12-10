"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { FilterDialog } from "@/components/ui/filter-dialog";
import { Input } from "@/components/ui/input";

import type { FilterField } from "./directory-query";
import { DoctorPicker } from "./doctor-picker";

function FilterInput({ field, query }: { field: FilterField; query: URLSearchParams }) {
  const id = `filter-${field.name}`;
  const value = query.get(field.name) ?? "";
  if (field.type === "doctor") return <DoctorPicker id={id} value={value} />;

  return (
    <Field className="min-w-0 gap-2">
      <FieldLabel htmlFor={id}>{field.label}</FieldLabel>
      {field.type === "select" ? (
        <select id={id} name={field.name} defaultValue={value} className="h-11 w-full rounded-md border border-input bg-card px-3 text-base sm:text-sm">
          <option value="">Any</option>
          {field.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      ) : (
        <Input id={id} name={field.name} type={field.type} defaultValue={value} maxLength={field.type === "text" ? field.maxLength : undefined} />
      )}
    </Field>
  );
}

export function DirectoryFilters({ title, filters, query, onApply, onClear }: {
  title: string; filters: readonly FilterField[]; query: URLSearchParams;
  onApply: (values: Record<string, string>) => void; onClear: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const count = filters.filter(({ name }) => query.has(name)).length;

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const values = Object.fromEntries(filters.map(({ name }) => [name, String(form.get(name) ?? "").trim()]));

    if (values.dateFrom && values.dateTo && values.dateFrom > values.dateTo) {
      setError("The end date must be on or after the start date.");
      return;
    }

    onApply(values);
    setOpen(false);
  }

  return (
    <>
      <FilterDialog title={`Filter ${title.toLowerCase()}`} count={count} open={open} onOpenChange={(next) => { setError(""); setOpen(next); }}>
        <form onSubmit={apply} className="flex flex-col gap-6 p-5">
          <FieldGroup className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
            {filters.map((field) => <FilterInput key={field.name} field={field} query={query} />)}
          </FieldGroup>
          {error && <FieldError>{error}</FieldError>}
          <div className="flex flex-wrap justify-end gap-2 border-t pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Apply filters</Button>
          </div>
        </form>
      </FilterDialog>
      {count > 0 && <Button type="button" variant="ghost" onClick={onClear}>Clear filters</Button>}
    </>
  );
}
