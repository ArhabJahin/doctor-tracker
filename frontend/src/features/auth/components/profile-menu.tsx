"use client";

import { useQueryClient } from "@tanstack/react-query";
import { ChevronDown, LogOut } from "lucide-react";
import { DropdownMenu } from "radix-ui";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

import { submitAuth } from "../auth-client";

export function ProfileMenu({ name, email }: { name: string; email: string }) {
  const [busy, setBusy] = useState(false);
  const client = useQueryClient();
  const notify = useToast();
  const initials = name.trim().split(/\s+/u).slice(0, 2).map((part) => Array.from(part)[0]).join("").toUpperCase();

  async function signOut() {
    setBusy(true);
    try {
      const status = await submitAuth("logout");
      if (status === 204 || status === 401) {
        client.clear();
        window.location.replace("/login");
        return;
      }
    } catch {
      // The current session remains in place if logout cannot be confirmed.
    }

    notify({ variant: "error", title: "Could not sign out", description: "Try again from the profile menu." });
    setBusy(false);
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <Button type="button" variant="ghost" aria-label="Profile menu" className="h-12 max-w-[16rem] justify-start gap-2.5 px-1 sm:px-2">
          <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-sm font-bold text-accent-foreground">{initials || "A"}</span>
          <span className="hidden min-w-0 flex-1 text-left leading-tight sm:block">
            <span className="block truncate font-semibold">{name}</span>
            <span className="mt-0.5 block text-xs font-medium text-muted-foreground">Administrator</span>
          </span>
          <ChevronDown aria-hidden="true" className="hidden text-muted-foreground sm:block" />
        </Button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" sideOffset={10} collisionPadding={12} className="page-enter z-50 w-64 max-w-[calc(100vw-1.5rem)] rounded-xl border bg-popover p-1.5 shadow-overlay">
          <DropdownMenu.Label className="px-3 py-2.5">
            <span className="block text-sm font-semibold [overflow-wrap:anywhere]">{name}</span>
            <span className="mt-1 block text-xs text-muted-foreground [overflow-wrap:anywhere]">{email}</span>
          </DropdownMenu.Label>
          <DropdownMenu.Separator className="my-1 h-px bg-border" />
          <DropdownMenu.Item disabled={busy} onSelect={(event) => {
            event.preventDefault();
            void signOut();
          }} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md px-3 text-sm font-semibold outline-none data-disabled:opacity-60 data-highlighted:bg-accent data-highlighted:text-accent-foreground">
            <LogOut aria-hidden="true" className="size-4" /> {busy ? "Signing out…" : "Sign out"}
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
