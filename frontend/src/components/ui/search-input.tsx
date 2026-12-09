import { Search } from "lucide-react";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

import { Input } from "./input";

export function SearchInput({ label, className, ...props }: ComponentProps<typeof Input> & { label: string }) {
  return (
    <div className="relative w-full min-w-0">
      <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 size-[17px] -translate-y-1/2 text-secondary-strong" />
      <Input {...props} type="search" aria-label={label} placeholder={label} className={cn("pl-10", className)} />
    </div>
  );
}
