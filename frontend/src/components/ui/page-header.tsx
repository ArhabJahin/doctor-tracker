import type { ReactNode } from "react";

export function PageHeader({ title, description, actions, level = 1 }: { title: string; description?: string; actions?: ReactNode; level?: 1 | 2 }) {
  const Heading = level === 1 ? "h1" : "h2";
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <Heading className={level === 1 ? "text-[2rem] leading-[1.12] font-bold tracking-[-0.055em] sm:text-[2.5rem] xl:text-[2.75rem]" : "text-2xl font-semibold tracking-tight"}>{title}</Heading>
        {description && <p className="mt-2 text-[15px] leading-relaxed text-secondary-strong sm:text-base">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}
