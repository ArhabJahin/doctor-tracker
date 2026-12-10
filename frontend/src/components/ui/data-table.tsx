import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export type Column<T> = { key: string; title: string; cell: (record: T) => ReactNode; className?: string };

export function DataTable<T extends { id: string }>({ label, columns, rows, empty, tableClassName }: {
  label: string; columns: readonly Column<T>[]; rows: readonly T[]; empty?: ReactNode; tableClassName?: string;
}) {
  const hasRows = rows.length > 0;

  return (
    <>
      {hasRows && <p className="border-t px-4 py-2 text-xs text-secondary-strong sm:hidden">Scroll the table to see more columns.</p>}
      <div role="region" aria-label={`${label} table`} tabIndex={hasRows ? 0 : undefined} className={cn("w-full overflow-x-auto focus-visible:outline-offset-[-2px]", !hasRows && "hidden sm:block")}>
        <table className={cn("w-full min-w-[660px] border-separate border-spacing-0 text-left text-sm", tableClassName)}>
          <caption className="sr-only">{label}</caption>
          <thead className="bg-muted text-secondary-strong">
            <tr>
              {columns.map(({ key, title, className }, index) => (
                <th scope="col" key={key} className={cn("border-b px-5 py-3.5 text-[13px] font-semibold whitespace-nowrap", index === 0 && "sticky left-0 z-10 bg-muted", className)}>{title}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((record) => (
              <tr key={record.id} className="group">
                {columns.map(({ key, cell, className }, index) => index === 0 ? (
                  <th scope="row" key={key} className={cn("sticky left-0 z-10 border-b bg-card px-5 py-3.5 font-semibold [overflow-wrap:anywhere] group-hover:bg-background", className)}>{cell(record)}</th>
                ) : (
                  <td key={key} className={cn("border-b px-5 py-3.5 text-secondary-strong [overflow-wrap:anywhere] group-hover:bg-background", className)}>{cell(record)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!hasRows && empty}
    </>
  );
}
