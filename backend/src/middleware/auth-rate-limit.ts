import { createHmac } from "node:crypto";
import type { RequestHandler } from "express";
import ipaddr from "ipaddr.js";
import { MongoServerError } from "mongodb";

import { getDatabase } from "../config/database.js";
import { sessionIsActive } from "../features/auth/auth-session.js";
import { ApiError } from "./errors.js";

export const authRateCollection = "auth_rate_limits";
const windowMs = 15 * 60 * 1000;

function networkKey(address: string) {
  if (!ipaddr.isValid(address)) return "unknown";

  const ip = ipaddr.process(address);
  return ip.kind() === "ipv4" ? ip.toString() : Buffer.from(ip.toByteArray().slice(0, 8)).toString("hex");
}

export function limitAuthAttempts(action: "login" | "csrf", limit: number, secret: string): RequestHandler {
  const collection = getDatabase().collection<{ _id: string; attempts: number; expiresAt: Date }>(authRateCollection);

  return async (request, response, next) => {
    // Reusing a signed-in session's existing token does not create a guest session.
    if (action === "csrf" && request.session.userId && request.session.csrfToken && sessionIsActive(request)) {
      next();
      return;
    }

    const now = Date.now();
    const expiresAt = new Date((Math.floor(now / windowMs) + 1) * windowMs);
    const ip = networkKey(response.locals.proxyClientIp ?? request.ip ?? request.socket.remoteAddress ?? "");
    const key = createHmac("sha256", secret).update(`${action}:${ip}:${expiresAt.getTime()}`).digest("hex");
    const update = { $inc: { attempts: 1 }, $setOnInsert: { expiresAt } };
    const options = { returnDocument: "after" as const, projection: { attempts: 1 } };
    let bucket;

    try {
      bucket = await collection.findOneAndUpdate({ _id: key }, update, { ...options, upsert: true });
    } catch (error) {
      if (!(error instanceof MongoServerError) || error.code !== 11000) throw error;
      bucket = await collection.findOneAndUpdate({ _id: key }, update, options);
    }

    if (!bucket) throw new Error("Could not record authentication rate limit");

    if (bucket.attempts > limit) {
      response.set("Retry-After", String(Math.ceil((expiresAt.getTime() - now) / 1000)));
      throw new ApiError(429, "Too many requests. Try again later.");
    }

    next();
  };
}
