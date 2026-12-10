import type { ReactNode } from "react";

import { AppShell } from "@/components/layout/app-shell";
import { QueryProvider } from "@/components/providers/query-provider";
import { ToastProvider } from "@/components/ui/toast";
import { requireAdminSession } from "@/features/auth/server-session";

export default async function PrivateLayout({ children }: Readonly<{ children: ReactNode }>) {
  const { name, email } = await requireAdminSession();

  return <QueryProvider><ToastProvider><AppShell admin={{ name, email }}>{children}</AppShell></ToastProvider></QueryProvider>;
}
