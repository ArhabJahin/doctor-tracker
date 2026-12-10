import type { NextRequest } from "next/server";

import { getApiOrigin } from "@/config/api-origin";
import { forwardIngressHeaders } from "@/lib/api-forwarding";

const requestHeaders = [
  "content-encoding", "content-type", "cookie", "origin", "sec-fetch-site",
  "x-csrf-token", "x-forwarded-for",
] as const;
const transportHeaders = new Set([
  "connection", "content-encoding", "content-length", "keep-alive", "proxy-authenticate",
  "proxy-authorization", "set-cookie", "te", "trailer", "transfer-encoding", "upgrade",
]);

async function proxy(request: NextRequest) {
  const target = new URL(getApiOrigin());
  target.pathname = request.nextUrl.pathname;
  target.search = request.nextUrl.search;

  const headers = new Headers();
  for (const name of requestHeaders) {
    const value = request.headers.get(name);
    if (value !== null) headers.set(name, value);
  }
  forwardIngressHeaders(request.headers, headers);

  try {
    const body = request.body;
    const upstream = await fetch(target, {
      method: request.method,
      headers,
      ...(body && { body, duplex: "half" as const }),
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(30_000)]),
    });

    const outgoing = new Headers();
    upstream.headers.forEach((value, name) => {
      if (!transportHeaders.has(name)) outgoing.set(name, value);
    });
    for (const cookie of upstream.headers.getSetCookie()) outgoing.append("Set-Cookie", cookie);

    const payload = upstream.body ? await upstream.arrayBuffer() : null;
    return new Response(payload, { status: upstream.status, headers: outgoing });
  } catch {
    // Upstream URLs can contain patient search terms. Keep errors independent of request data.
    console.error("Express API proxy request failed");
    return Response.json({ error: { message: "API temporarily unavailable" } }, {
      status: 502,
      headers: { "Cache-Control": "private, no-store" },
    });
  }
}

export {
  proxy as GET, proxy as HEAD, proxy as POST, proxy as PUT,
  proxy as PATCH, proxy as DELETE, proxy as OPTIONS,
};
