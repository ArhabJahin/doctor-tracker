import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";

export function DirectoryLoading({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col gap-6 sm:gap-7" aria-busy="true">
      <PageHeader title={title} description={description} />
      <Card className="overflow-hidden" aria-label={`Loading ${title.toLowerCase()}`}>
        <div className="flex gap-3 border-b p-5"><Skeleton className="h-11 flex-1" /><Skeleton className="h-11 w-24" /></div>
        <div className="grid gap-5 p-5">
          {[0, 1, 2, 3].map((row) => <Skeleton key={row} className="h-8 w-full" />)}
        </div>
      </Card>
      <p role="status" className="sr-only">Loading {title.toLowerCase()}…</p>
    </div>
  );
}
