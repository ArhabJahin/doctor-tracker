import "server-only";

export function forwardIngressHeaders(incoming: Pick<Headers, "get">, outgoing: Headers) {
  const protocol = incoming.get("x-forwarded-proto");
  const secret = process.env.API_PROXY_SECRET;
  if (!secret) {
    if (protocol) outgoing.set("X-Forwarded-Proto", protocol);
    return;
  }

  outgoing.set("X-Doctor-Tracker-Proxy", secret);
  if (protocol === "https") outgoing.set("X-Doctor-Tracker-Proto", "https");
  const address = incoming.get(process.env.VERCEL === "1" ? "x-vercel-forwarded-for" : "x-forwarded-for");
  const clientIp = address?.trim();
  if (clientIp) outgoing.set("X-Doctor-Tracker-Client-IP", clientIp);
}
