export function getApiOrigin() {
  const value = process.env.API_ORIGIN ?? "http://127.0.0.1:4000";
  const origin = URL.parse(value);

  if (
    !origin ||
    !["http:", "https:"].includes(origin.protocol) ||
    origin.username ||
    origin.password ||
    origin.pathname !== "/" ||
    origin.search ||
    origin.hash
  ) {
    throw new Error("API_ORIGIN must be an HTTP(S) origin without credentials, a path, or a query.");
  }

  if (process.env.API_PROXY_SECRET && origin.protocol !== "https:" &&
    !["127.0.0.1", "localhost", "[::1]"].includes(origin.hostname)) {
    throw new Error("API_ORIGIN must use HTTPS when API_PROXY_SECRET is configured.");
  }

  return origin.origin;
}
