import "server-only";

import { headers } from "next/headers";
import { cache } from "react";

import { getApiOrigin } from "@/config/api-origin";

export const getAdminApiHeaders = cache(async () => {
  const incoming = await headers();
  const cookie = incoming.get("cookie")?.split(";")
    .map((entry) => entry.trim())
    .filter((entry) => /^(?:__Host-)?doctor-tracker\.sid=/u.test(entry))
    .join("; ");

  const upstream = new Headers();
  if (cookie) upstream.set("Cookie", cookie);
  const forwardedProtocol = incoming.get("x-forwarded-proto");
  if (forwardedProtocol) upstream.set("X-Forwarded-Proto", forwardedProtocol);
  return upstream;
});

export async function fetchAdminApi(path: `/api/v1/${string}`) {
  return fetch(`${getApiOrigin()}${path}`, {
    headers: await getAdminApiHeaders(),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(5000),
  });
}
