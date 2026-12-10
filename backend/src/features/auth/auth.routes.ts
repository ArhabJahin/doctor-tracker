import { Router } from "express";

import { requireCsrf, requireSameOriginFetch } from "../../middleware/auth.js";
import { limitAuthAttempts } from "../../middleware/auth-rate-limit.js";
import type { configureSession } from "./auth-session.js";
import { csrf, login, logout, me } from "./auth.controller.js";

export function createPublicAuthRouter(secret: string) {
  const router = Router();

  router.get("/csrf", requireSameOriginFetch, limitAuthAttempts("csrf", 60, secret), csrf);
  router.post("/login", requireCsrf, limitAuthAttempts("login", 10, secret), login);

  return router;
}

export function createPrivateAuthRouter(cookie: ReturnType<typeof configureSession>["clearCookie"]) {
  const router = Router();

  router.get("/me", me);
  router.post("/logout", logout(cookie));

  return router;
}
