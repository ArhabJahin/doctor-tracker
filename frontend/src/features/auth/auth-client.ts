import { ApiError, requestApi } from "@/lib/api-client";

import type { LoginValues } from "./validation";

export async function submitAuth(action: "login" | "logout", credentials?: LoginValues) {
  try {
    return (await requestApi(`/api/v1/auth/${action}`, { method: "POST", body: credentials })).status;
  } catch (error) {
    if (error instanceof ApiError) return error.status;
    throw error;
  }
}
