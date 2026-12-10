"use client";

import type { UseQueryResult } from "@tanstack/react-query";
import { CircleAlert, RotateCcw, type LucideIcon } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ContentState } from "@/components/ui/content-state";
import { DataTable, type Column } from "@/components/ui/data-table";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/ui/search-input";
import { Skeleton } from "@/components/ui/skeleton";
import { apiErrorMessage } from "@/lib/api-client";

import { DirectoryFilters } from "./directory-filters";
import type { FilterField } from "./directory-query";
import type { Listing } from "./records-api";
import type { useDirectory } from "./use-directory";

type Props<T> = {
  title: "Doctors" | "Patients";
  description?: string;
  level?: 1 | 2;
  icon: LucideIcon;
  columns: readonly Column<T>[];
  filters: readonly FilterField[];
  state: ReturnType<typeof useDirectory>;
  results: UseQueryResult<Listing<T>, Error>;
  actions?: ReactNode;
};

function DirectorySearch({ label, value, onSearch }: { label: string; value: string; onSearch: (value: string) => void }) {
  const [applied, setApplied] = useState(value);
  const [draft, setDraft] = useState(value);

  if (applied !== value) {
    setApplied(value);
    if (draft.trim() !== value) setDraft(value);
  }

  const next = draft.trim();
  useEffect(() => {
    if (next === value) return;
    const timer = setTimeout(() => onSearch(next), 300);
    return () => clearTimeout(timer);
  }, [next, value, onSearch]);

  return (
    <form onSubmit={(event) => { event.preventDefault(); if (next !== value) onSearch(next); }} className="flex min-w-0 flex-1 basis-full items-center gap-2 sm:basis-0">
      <SearchInput label={label} value={draft} maxLength={160} onChange={(event) => setDraft(event.target.value)} />
      <Button type="submit">Search</Button>
    </form>
  );
}

export function Directory<T extends { id: string }>({ title, description, level, icon, columns, filters, state, results, actions }: Props<T>) {
  const [searchVersion, resetSearch] = useState(0);
  const { query, search, applyFilters, clearFilters, clearSearchAndFilters, pageHref, setPage } = state;
  const q = query.get("q") ?? "";
  const plural = title.toLowerCase();
  const hasCriteria = Boolean(q || filters.some(({ name }) => query.has(name)));
  const listing = results.data;
  const beyondFirst = (listing?.pagination.page ?? 1) > 1;

  useEffect(() => {
    if (!listing || !results.isSuccess || results.isFetching || results.isPlaceholderData) return;
    const { page, limit, total } = listing.pagination;
    const lastPage = Math.max(1, Math.ceil(total / limit));
    if (page > lastPage && listing.data.length === 0) setPage(lastPage, true);
  }, [listing, results.isSuccess, results.isFetching, results.isPlaceholderData, setPage]);

  const reset = <Button type="button" variant="outline" onClick={() => { clearSearchAndFilters(); resetSearch((value) => value + 1); }}>Clear search and filters</Button>;

  return (
    <div className="page-enter flex min-w-0 flex-col gap-6 sm:gap-7">
      <PageHeader title={title} description={description} level={level} actions={actions} />
      <Card aria-label={`${title} directory`} className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-2.5 p-4 sm:gap-3.5 sm:p-5">
          <DirectorySearch key={searchVersion} label={`Search ${plural}`} value={q} onSearch={search} />
          {filters.length > 0 && <DirectoryFilters title={title} filters={filters} query={query} onApply={applyFilters} onClear={clearFilters} />}
        </div>
        {results.isPending ? (
          <div aria-busy="true" className="grid gap-4 border-t p-5">
            <p role="status" className="sr-only">Loading {plural}…</p>
            {[0, 1, 2, 3].map((row) => <Skeleton key={row} className="h-10 w-full" />)}
          </div>
        ) : results.isError ? (
          <ContentState variant="error" icon={CircleAlert} title={`Could not load ${plural}`} description={apiErrorMessage(results.error, "Try again to reload the directory.")} action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button type="button" onClick={() => void results.refetch()} disabled={results.isFetching}><RotateCcw aria-hidden="true" />{results.isFetching ? "Retrying…" : "Try again"}</Button>
              {hasCriteria && reset}
            </div>
          } />
        ) : listing && (
          <>
            <div aria-busy={results.isPlaceholderData}>
              <DataTable label={title} rows={listing.data} columns={columns} empty={
                <ContentState
                  icon={icon}
                  title={hasCriteria ? `No ${plural} match your search` : `No ${plural} ${beyondFirst ? "on this page" : "yet"}`}
                  description={hasCriteria ? "Try a different search or clear the filters." : beyondFirst ? "Go back to an earlier page to see more records." : `${title.slice(0, -1)} records will appear here once added.`}
                  action={hasCriteria ? reset : undefined}
                />
              } />
            </div>
            <Pagination info={listing.pagination} shown={listing.data.length} hrefFor={pageHref} onPageChange={setPage} pending={results.isPlaceholderData} />
          </>
        )}
      </Card>
    </div>
  );
}
