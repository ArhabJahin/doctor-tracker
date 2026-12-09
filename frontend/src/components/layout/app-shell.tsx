"use client";

import { ChevronRight, ChevronsLeft, ChevronsRight, House, LayoutDashboard, Menu, Stethoscope, UsersRound, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ProfileMenu } from "@/features/auth/components/profile-menu";
import { cn } from "@/lib/utils";

import { Brand } from "./brand";

const navigation = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/doctors", label: "Doctors", icon: Stethoscope },
  { href: "/patients", label: "Patients", icon: UsersRound },
] as const;

type NavPath = (typeof navigation)[number]["href"];

function SidebarLinks({ active, compact = false, onNavigate }: { active: NavPath; compact?: boolean; onNavigate?: () => void }) {
  return (
    <nav aria-label="Main navigation">
      <ul className="flex flex-col gap-1.5">
        {navigation.map(({ href, label, icon: Icon }) => {
          const selected = href === active;
          return (
            <li key={href}>
              <Link href={href} onNavigate={onNavigate} aria-current={selected ? "page" : undefined} title={compact ? label : undefined} className={cn(
                "relative flex min-h-11 items-center gap-3 overflow-hidden rounded-[9px] px-3.5 text-sm font-medium whitespace-nowrap text-sidebar-muted transition-colors hover:bg-sidebar-active hover:text-white focus-visible:outline-sidebar-accent motion-reduce:transition-none",
                selected && "bg-sidebar-active font-semibold text-white before:absolute before:inset-y-1.5 before:left-0 before:w-[3px] before:rounded-r-full before:bg-sidebar-accent",
                compact && "justify-center px-0",
              )}>
                <Icon aria-hidden="true" className="size-[18px] shrink-0" />
                <span className={compact ? "sr-only" : undefined}>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function AppShell({ admin, children }: { admin: { name: string; email: string }; children: ReactNode }) {
  const pathname = usePathname();
  const active = navigation.find(({ href }) => pathname === href || pathname.startsWith(`${href}/`)) ?? navigation[0];
  const doctorDetail = pathname.startsWith("/doctors/");
  const [compact, setCompact] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    const closeOnDesktop = (event: MediaQueryListEvent) => { if (event.matches) setMobileOpen(false); };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <div className="flex min-h-dvh bg-background">
      <a href="#main-content" className="sr-only z-[70] focus:not-sr-only focus:fixed focus:top-2 focus:left-3 focus:rounded-md focus:bg-card focus:px-4 focus:py-2 focus:font-semibold">Skip to content</a>
      <aside id="desktop-sidebar" className={cn("sticky top-0 hidden h-dvh shrink-0 flex-col overflow-hidden bg-sidebar text-white transition-[width] duration-200 motion-reduce:transition-none lg:flex", compact ? "w-[76px]" : "w-[clamp(15.5rem,19.9vw,19.75rem)]")}>
        <div className={cn("flex min-h-[88px] items-center px-5", compact && "justify-center px-0")}><Brand sidebar compact={compact} /></div>
        <div className={cn("mx-4 flex-1 border-t border-sidebar-line pt-4", compact && "mx-3")}>
          <SidebarLinks active={active.href} compact={compact} />
        </div>
        <div className={cn("mx-4 border-t border-sidebar-line py-4", compact && "mx-3")}>
          <button type="button" aria-controls="desktop-sidebar" aria-expanded={!compact} aria-label={compact ? "Expand sidebar" : "Collapse sidebar"} title={compact ? "Expand sidebar" : undefined} onClick={() => setCompact((value) => !value)} className={cn("flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-[9px] px-3.5 text-sm font-medium whitespace-nowrap text-sidebar-muted transition-colors hover:bg-sidebar-active hover:text-white focus-visible:outline-sidebar-accent motion-reduce:transition-none", compact && "justify-center px-0")}>
            {compact ? <ChevronsRight aria-hidden="true" className="size-[18px]" /> : <><ChevronsLeft aria-hidden="true" className="size-[18px] shrink-0" />Collapse sidebar</>}
          </button>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex h-16 min-w-0 items-center justify-between gap-2 border-b bg-card px-4 sm:h-[72px] sm:px-6 lg:px-8 xl:h-[84px]">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-4">
            <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
              <DialogTrigger asChild><Button type="button" variant="ghost" size="icon" className="-ml-2 lg:hidden" aria-label="Open navigation"><Menu aria-hidden="true" className="size-5" /></Button></DialogTrigger>
              <DialogContent placement="sidebar">
                <DialogTitle className="sr-only">Main navigation</DialogTitle>
                <DialogDescription className="sr-only">Open a Doctor Tracker page.</DialogDescription>
                <div className="mx-4 flex min-h-20 items-center justify-between gap-2 border-b border-sidebar-line">
                  <Brand sidebar />
                  <DialogClose asChild><Button type="button" size="icon" variant="ghost" aria-label="Close navigation" className="text-sidebar-muted hover:bg-sidebar-active hover:text-white focus-visible:outline-sidebar-accent"><X aria-hidden="true" /></Button></DialogClose>
                </div>
                <div className="px-3 py-4"><SidebarLinks active={active.href} onNavigate={() => setMobileOpen(false)} /></div>
              </DialogContent>
            </Dialog>
            <nav aria-label="Breadcrumb" className="min-w-0">
              <ol className="flex items-center gap-2 text-sm sm:gap-3">
                <li className={cn(doctorDetail && "hidden sm:list-item")}><Link href="/dashboard" aria-label="Home" className="grid size-11 place-items-center rounded-md text-secondary-strong hover:bg-muted hover:text-foreground"><House aria-hidden="true" className="size-[18px]" /></Link></li>
                <li aria-hidden="true" className={cn("text-muted-foreground", doctorDetail && "hidden sm:list-item")}><ChevronRight className="size-3.5" /></li>
                {doctorDetail ? <>
                  <li><Link href="/doctors" className="inline-flex min-h-11 items-center rounded-md px-1 font-medium text-secondary-strong hover:text-primary-action">Doctors</Link></li>
                  <li aria-hidden="true" className="text-muted-foreground"><ChevronRight className="size-3.5" /></li>
                  <li aria-current="page" className="truncate font-semibold">Doctor details</li>
                </> : <li className="truncate font-semibold" aria-current="page">{active.label}</li>}
              </ol>
            </nav>
          </div>
          <ProfileMenu name={admin.name} email={admin.email} />
        </header>
        <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-[1500px] px-4 py-7 outline-none sm:px-6 sm:py-9 lg:px-8 xl:px-9 xl:py-12">
          {children}
        </main>
      </div>
    </div>
  );
}
