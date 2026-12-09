import { timingSafeEqual } from "node:crypto";
import type { RequestHandler } from "express";

import { sessionIsActive } from "../features/auth/auth-session.js";
import { findSessionAdmin, type AdminUser } from "../features/auth/auth.service.js";
import { ApiError } from "./errors.js";

declare module "express-serve-static-core" {
  interface Locals {
    admin?: AdminUser;
  }
}

export const requireAdmin: RequestHandler = async (request, response, next) => {
  const id = request.session.userId;
  const admin = typeof id === "string" && sessionIsActive(request) ? await findSessionAdmin(id) : null;

  if (!admin) throw new ApiError(401, "Authentication required");

  response.locals.admin = admin;
  next();
};

const safeMethods = new Set(["GET", "HEAD", "OPTIONS"]);
const csrfPattern = /^[A-Za-z0-9_-]{43}$/u;

export function requireTrustedOrigin(origin: string, secure: boolean): RequestHandler {
  return (request, _response, next) => {
    if (secure && !request.secure) throw new ApiError(403, "HTTPS is required");

    const source = request.get("Origin");
    if ((!safeMethods.has(request.method) || source !== undefined) && source !== origin) {
      throw new ApiError(403, "Request could not be verified");
    }

    next();
  };
}

export const requireCsrf: RequestHandler = (request, _response, next) => {
  if (safeMethods.has(request.method)) {
    next();
    return;
  }

  const expected = request.session.csrfToken;
  const provided = request.get("X-CSRF-Token");

  if (
    !sessionIsActive(request) || !expected || !provided ||
    !csrfPattern.test(expected) || !csrfPattern.test(provided) ||
    !timingSafeEqual(Buffer.from(expected), Buffer.from(provided))
  ) {
    throw new ApiError(403, "Request could not be verified");
  }

  next();
};
