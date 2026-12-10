import { timingSafeEqual } from "node:crypto";
import { isIP } from "node:net";
import type { RequestHandler } from "express";

import { sessionIsActive } from "../features/auth/auth-session.js";
import { findSessionAdmin, type AdminUser } from "../features/auth/auth.service.js";
import { ApiError } from "./errors.js";

declare module "express-serve-static-core" {
  interface Locals {
    admin?: AdminUser;
    proxyClientIp?: string;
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

export function requireTrustedOrigin(origin: string, secure: boolean, proxySecret: string): RequestHandler {
  const expected = Buffer.from(proxySecret);

  return (request, response, next) => {
    if (proxySecret) {
      const presented = Buffer.from(request.get("X-Doctor-Tracker-Proxy") ?? "");
      if (presented.length !== expected.length || !timingSafeEqual(presented, expected)) {
        throw new ApiError(403, "Request could not be verified");
      }

      if (request.get("X-Doctor-Tracker-Proto") !== "https") throw new ApiError(403, "HTTPS is required");
      // express-session reads this after the proxy is authenticated.
      request.headers["x-forwarded-proto"] = "https";
      const clientIp = request.get("X-Doctor-Tracker-Client-IP") ?? "";
      response.locals.proxyClientIp = isIP(clientIp) ? clientIp : "";
    } else if (secure && !request.secure) {
      throw new ApiError(403, "HTTPS is required");
    }

    const source = request.get("Origin");
    if ((!safeMethods.has(request.method) || source !== undefined) && source !== origin) {
      throw new ApiError(403, "Request could not be verified");
    }

    next();
  };
}

export const requireSameOriginFetch: RequestHandler = (request, _response, next) => {
  const site = request.get("Sec-Fetch-Site");
  if (site && site !== "same-origin") throw new ApiError(403, "Request could not be verified");
  next();
};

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
