import { Router } from "express";

import { requireCsrf } from "../../middleware/auth.js";
import { limitAuthAttempts } from "../../middleware/auth-rate-limit.js";
import { ApiError } from "../../middleware/errors.js";
import { authenticateAdmin } from "./auth.service.js";
import { configureSession, destroySession, issueCsrfToken, startAdminSession } from "./auth-session.js";
import { loginSchema } from "./auth.validation.js";

export function createPublicAuthRouter(secret: string) {
  const router = Router();

  router.get("/csrf", limitAuthAttempts("csrf", 60, secret), async (request, response) => {
    const site = request.get("Sec-Fetch-Site");
    if (site && site !== "same-origin") throw new ApiError(403, "Request could not be verified");

    response.json({ csrfToken: await issueCsrfToken(request) });
  });

  router.post("/login", requireCsrf, limitAuthAttempts("login", 10, secret), async (request, response) => {
    const input = loginSchema.safeParse(request.body);
    const admin = input.success ? await authenticateAdmin(input.data.email, input.data.password) : null;

    if (!admin) throw new ApiError(401, "Invalid email or password");

    await startAdminSession(request, admin);
    response.json({ user: admin });
  });

  return router;
}

export function createPrivateAuthRouter(cookie: ReturnType<typeof configureSession>["clearCookie"]) {
  const router = Router();

  router.get("/me", (_request, response) => {
    response.json({ user: response.locals.admin });
  });

  router.post("/logout", async (request, response) => {
    await destroySession(request);
    response.clearCookie(cookie.name, cookie.options).status(204).end();
  });

  return router;
}
