import type { RequestHandler } from "express";

import { ApiError } from "../../middleware/errors.js";
import { destroySession, issueCsrfToken, startAdminSession, type configureSession } from "./auth-session.js";
import { authenticateAdmin } from "./auth.service.js";
import { loginSchema } from "./auth.validation.js";

export const csrf: RequestHandler = async (request, response) => {
  response.json({ csrfToken: await issueCsrfToken(request) });
};

export const login: RequestHandler = async (request, response) => {
  const input = loginSchema.safeParse(request.body);
  const admin = input.success ? await authenticateAdmin(input.data.email, input.data.password) : null;

  if (!admin) throw new ApiError(401, "Invalid email or password");

  await startAdminSession(request, admin);
  response.json({ user: admin });
};

export const me: RequestHandler = (_request, response) => {
  response.json({ user: response.locals.admin });
};

export function logout(cookie: ReturnType<typeof configureSession>["clearCookie"]): RequestHandler {
  return async (request, response) => {
    await destroySession(request);
    response.clearCookie(cookie.name, cookie.options).status(204).end();
  };
}
