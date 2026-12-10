import { randomBytes } from "node:crypto";
import MongoStore from "connect-mongo";
import type { Request } from "express";
import session from "express-session";

import { getDatabase, getDatabaseClient } from "../../config/database.js";
import type { AdminUser } from "./auth.service.js";

declare module "express-session" {
  interface SessionData {
    userId?: string;
    expiresAt?: number;
    csrfToken?: string;
  }
}

const guestSessionMs = 10 * 60 * 1000;
const adminSessionMs = 8 * 60 * 60 * 1000;
export const sessionCollection = "sessions";

export function configureSession(secret: string, secure: boolean, authenticatedProxy = false) {
  const name = secure ? "__Host-doctor-tracker.sid" : "doctor-tracker.sid";
  const cookie = { path: "/", httpOnly: true, secure, sameSite: "lax" as const };
  const store = MongoStore.create({
    client: getDatabaseClient(),
    dbName: getDatabase().databaseName,
    collectionName: sessionCollection,
    autoRemove: "disabled",
    ttl: adminSessionMs / 1000,
    touchAfter: adminSessionMs / 1000,
  });

  return {
    middleware: session({
      name,
      secret,
      store,
      proxy: authenticatedProxy || undefined,
      resave: false,
      saveUninitialized: false,
      cookie: { ...cookie, maxAge: guestSessionMs },
    }),
    clearCookie: { name, options: cookie },
  };
}

export function sessionIsActive(request: Request) {
  const expiresAt = request.session.expiresAt;
  return typeof expiresAt === "number" && expiresAt > Date.now();
}

function regenerate(request: Request) {
  return new Promise<void>((resolve, reject) => {
    request.session.regenerate((error: unknown) => (error ? reject(error) : resolve()));
  });
}

function save(request: Request) {
  return new Promise<void>((resolve, reject) => {
    request.session.save((error: unknown) => (error ? reject(error) : resolve()));
  });
}

export async function issueCsrfToken(request: Request) {
  if (sessionIsActive(request) && request.session.csrfToken) return request.session.csrfToken;

  if (request.session.expiresAt !== undefined) await regenerate(request);

  const token = randomBytes(32).toString("base64url");
  request.session.csrfToken = token;
  request.session.expiresAt = Date.now() + guestSessionMs;
  await save(request);
  return token;
}

export async function startAdminSession(request: Request, user: AdminUser) {
  await regenerate(request);
  request.session.userId = user.id;
  request.session.expiresAt = Date.now() + adminSessionMs;
  request.session.csrfToken = randomBytes(32).toString("base64url");
  request.session.cookie.maxAge = adminSessionMs;
  await save(request);
}

export function destroySession(request: Request) {
  return new Promise<void>((resolve, reject) => {
    request.session.destroy((error: unknown) => (error ? reject(error) : resolve()));
  });
}
