import { z } from "zod";

type ApiPath = `/api/v1/${string}`;
type Options = { method?: "POST" | "PATCH" | "DELETE"; body?: object; signal?: AbortSignal };

export class ApiError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
    this.name = "ApiError";
  }
}

const errorSchema = z.object({ error: z.object({ message: z.string() }) });
const csrfSchema = z.object({ csrfToken: z.string().regex(/^[A-Za-z0-9_-]{43}$/u) });

async function send(path: ApiPath, options: RequestInit) {
  const response = await fetch(path, { ...options, credentials: "same-origin", cache: "no-store" });
  if (!response.ok) {
    const error = errorSchema.safeParse(await response.json().catch(() => null));
    throw new ApiError(response.status, error.success ? error.data.error.message : "Could not complete the request.");
  }
  return response;
}

export async function requestApi(path: ApiPath, { method, body, signal }: Options = {}) {
  const headers = new Headers();
  if (method) {
    const csrf = await send("/api/v1/auth/csrf", { signal });
    headers.set("X-CSRF-Token", csrfSchema.parse(await csrf.json()).csrfToken);
  }
  if (body) headers.set("Content-Type", "application/json");

  return send(path, { method, headers, body: body ? JSON.stringify(body) : undefined, signal });
}

export async function readApi<T extends z.ZodType>(path: ApiPath, schema: T, options?: Options): Promise<z.output<T>> {
  const response = await requestApi(path, options);
  return schema.parse(await response.json());
}

export function apiErrorMessage(error: unknown, fallback: string) {
  if (!(error instanceof ApiError)) return fallback;
  if (error.status === 401) return "Your session has expired. Please sign in again.";
  if (error.status === 403) return "The request could not be verified. Try again or sign in again.";
  if (error.status >= 400 && error.status < 500) return error.message;
  return fallback;
}
