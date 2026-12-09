import "server-only";

import { redirect } from "next/navigation";
import { cache } from "react";
import { z } from "zod";

import { fetchAdminApi, getAdminApiHeaders } from "@/lib/admin-api";

const sessionResponse = z.object({
  user: z.object({ id: z.string(), name: z.string(), email: z.string(), role: z.literal("admin") }),
});

export const getAdminSession = cache(async () => {
  if (!(await getAdminApiHeaders()).has("cookie")) return null;
  const response = await fetchAdminApi("/api/v1/auth/me");

  if (response.status === 401) return null;
  if (!response.ok) throw new Error("Could not verify the administrator session");

  return sessionResponse.parse(await response.json()).user;
});

export async function requireAdminSession() {
  const admin = await getAdminSession();
  if (!admin) redirect("/login");
  return admin;
}
