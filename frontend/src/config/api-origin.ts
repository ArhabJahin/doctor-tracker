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

  return origin.origin;
}
