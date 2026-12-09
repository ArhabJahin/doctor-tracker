import type { ReactNode } from "react";

import { AppShell } from "@/components/layout/app-shell";
import { requireAdminSession } from "@/features/auth/server-session";

export default async function PrivateLayout({ children }: Readonly<{ children: ReactNode }>) {
  const { name, email } = await requireAdminSession();

  return <AppShell admin={{ name, email }}>{children}</AppShell>;
}
