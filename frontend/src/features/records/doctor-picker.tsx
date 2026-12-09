"use client";

import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field";
import { SearchInput } from "@/components/ui/search-input";
import { useDebouncedValue } from "@/hooks/use-debounced-value";

import { getDoctor, getDoctors } from "./records-api";
import { recordKeys, useRecordList } from "./record-queries";

export function DoctorPicker({ id, value }: { id: string; value: string }) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selection, setSelection] = useState(value);
  const q = useDebouncedValue(search.trim());
  const params = new URLSearchParams({ limit: "10", page: String(page) });
  if (q) params.set("q", q);

  const list = useRecordList(recordKeys.doctors, params, getDoctors);
  const items = list.data?.data ?? [];
  const selectedVisible = items.some(({ id }) => id === selection);
  const selected = useQuery({
    queryKey: recordKeys.doctor(selection),
    queryFn: ({ signal }) => getDoctor(selection, signal),
    enabled: Boolean(selection) && !selectedVisible,
  });
  const previous = page > 1 && !list.isPlaceholderData;
  const next = list.data?.pagination.hasNextPage && !list.isPlaceholderData;

  return (
    <div className="flex flex-col gap-2">
      <FieldLabel htmlFor={id}>Assigned doctor</FieldLabel>
      <SearchInput label="Find a doctor" value={search} maxLength={160} onKeyDown={(event) => {
        if (event.key === "Enter") event.preventDefault();
      }} onChange={(event) => { setSearch(event.target.value); setPage(1); }} />
      <select id={id} name="doctorId" value={selection} onChange={(event) => setSelection(event.target.value)} className="h-11 w-full rounded-md border border-input bg-card px-3 text-base sm:text-sm">
        <option value="">Any doctor</option>
        {selection && !selectedVisible && <option value={selection}>{selected.data?.name ?? (selected.isError ? "Unavailable doctor" : "Loading selected doctor…")}</option>}
        {items.map((doctor) => <option key={doctor.id} value={doctor.id}>{doctor.name} · {doctor.hospital}</option>)}
      </select>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-secondary-strong" aria-live="polite">{list.isError ? "Could not load doctors." : list.isFetching ? "Loading doctors…" : !items.length ? "No matching doctors" : `Page ${page}`}</span>
        {list.isError ? <Button size="sm" variant="ghost" type="button" onClick={() => void list.refetch()}>Retry</Button> : (page > 1 || next) && (
          <div className="flex gap-1">
            <Button size="icon" variant="ghost" type="button" aria-label="Previous doctor options" disabled={!previous} onClick={() => setPage(page - 1)}><ChevronLeft aria-hidden="true" /></Button>
            <Button size="icon" variant="ghost" type="button" aria-label="Next doctor options" disabled={!next} onClick={() => setPage(page + 1)}><ChevronRight aria-hidden="true" /></Button>
          </div>
        )}
      </div>
    </div>
  );
}
