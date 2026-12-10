"use client";

import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field";
import { SearchInput } from "@/components/ui/search-input";
import { useDebouncedValue } from "@/hooks/use-debounced-value";

import { getDoctor, getDoctorOptions } from "./records-api";
import { recordKeys, useRecordList } from "./record-queries";

export function DoctorPicker({ id, value }: { id: string; value: string }) {
  const [search, setSearch] = useState("");
  const [cursor, setCursor] = useState({ q: "", page: 1 });
  const [selection, setSelection] = useState({ id: value, label: "" });
  const q = useDebouncedValue(search.trim());
  const page = cursor.q === q ? cursor.page : 1;
  if (cursor.q !== q) setCursor({ q, page: 1 });
  const params = new URLSearchParams({ limit: "10", page: String(page) });
  if (q) params.set("q", q);

  const list = useRecordList(recordKeys.doctorOptions, params, getDoctorOptions);
  const items = list.data?.data ?? [];
  const selectedVisible = items.some(({ id }) => id === selection.id);
  const selected = useQuery({
    queryKey: recordKeys.doctor(selection.id),
    queryFn: ({ signal }) => getDoctor(selection.id, signal),
    enabled: Boolean(selection.id && !selection.label && !list.isPending && !selectedVisible),
  });
  const loading = search.trim() !== q || list.isFetching;
  const previous = page > 1 && !loading;
  const next = list.data?.pagination.hasNextPage && !loading;
  const showPagination = page > 1 || Boolean(next);
  const status = loading ? "Loading doctors…" : list.isError ? "Could not load doctors."
    : !items.length ? "No matching doctors" : showPagination ? `Page ${page}` : "";

  return (
    <div className="flex min-w-0 flex-col gap-2 sm:col-span-2">
      <FieldLabel htmlFor={id}>Assigned doctor</FieldLabel>
      <div className="grid gap-2 sm:grid-cols-2 sm:gap-x-4">
        <SearchInput label="Find a doctor" value={search} maxLength={160} onKeyDown={(event) => {
          if (event.key === "Enter") event.preventDefault();
        }} onChange={(event) => setSearch(event.target.value)} />
        <select id={id} name="doctorId" value={selection.id} onChange={(event) => {
          const { value, selectedOptions } = event.target;
          setSelection({ id: value, label: value ? selectedOptions[0]?.text ?? "" : "" });
        }} className="h-11 w-full min-w-0 rounded-md border border-input bg-card px-3 text-base sm:text-sm">
          <option value="">Any doctor</option>
          {selection.id && !selectedVisible && <option value={selection.id}>{selection.label || selected.data?.name || (selected.isError ? "Unavailable doctor" : "Loading selected doctor…")}</option>}
          {items.map((doctor) => <option key={doctor.id} value={doctor.id}>{doctor.name} · {doctor.hospital}</option>)}
        </select>
      </div>
      <div className="flex items-center justify-between gap-x-2 empty:hidden">
        {status && <span className="text-xs text-secondary-strong" role="status">{status}</span>}
        {list.isError ? <Button size="sm" variant="ghost" type="button" onClick={() => void list.refetch()}>Retry</Button> : showPagination && (
          <div className="flex gap-1">
            <Button size="icon" variant="ghost" type="button" aria-label="Previous doctor options" disabled={!previous} onClick={() => setCursor({ q, page: page - 1 })}><ChevronLeft aria-hidden="true" /></Button>
            <Button size="icon" variant="ghost" type="button" aria-label="Next doctor options" disabled={!next} onClick={() => setCursor({ q, page: page + 1 })}><ChevronRight aria-hidden="true" /></Button>
          </div>
        )}
      </div>
    </div>
  );
}
