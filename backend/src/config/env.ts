import { isIP } from "node:net";
import { z } from "zod";

const databaseEnvironment = z.object({
  MONGODB_URI: z.string().trim().regex(/^mongodb(?:\+srv)?:\/\/[^/\s]/),
});

const trustedProxies = z.string().default("").transform((value) =>
  value.split(",").map((part) => part.trim()).filter(Boolean),
).refine((addresses) => addresses.every((address) => address === "loopback" || isIP(address) !== 0));

const environment = databaseEnvironment.extend({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  HOST: z.string().trim().min(1).default("127.0.0.1"),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  APP_ORIGIN: z.string().trim().url().refine((value) => {
    const origin = URL.parse(value);
    return origin && ["http:", "https:"].includes(origin.protocol) &&
      (value === origin.origin || value === `${origin.origin}/`);
  }).transform((value) => new URL(value).origin),
  SESSION_SECRET: z.string().regex(/^[A-Za-z0-9_-]{43,}$/u),
  API_PROXY_SECRET: z.union([z.literal(""), z.string().regex(/^[A-Za-z0-9_-]{43,}$/u)]).default(""),
  TRUSTED_PROXY_IPS: trustedProxies,
}).superRefine((config, context) => {
  if (config.NODE_ENV !== "production") return;

  if (!config.APP_ORIGIN.startsWith("https://")) {
    context.addIssue({ code: "custom", path: ["APP_ORIGIN"], message: "HTTPS is required" });
  }
  if (!config.API_PROXY_SECRET && config.TRUSTED_PROXY_IPS.length === 0) {
    context.addIssue({ code: "custom", path: ["API_PROXY_SECRET"], message: "A trusted ingress is required" });
  }
});

function parseEnv<T extends z.ZodType>(schema: T, env: NodeJS.ProcessEnv): z.output<T> {
  const result = schema.safeParse(env);

  if (!result.success) {
    const fields = result.error.issues.map((issue) => issue.path.join(".")).join(", ");
    throw new Error(`Missing or invalid environment variables: ${fields}`);
  }

  return result.data;
}

export function readEnv(env: NodeJS.ProcessEnv = process.env) {
  return parseEnv(environment, env);
}

export function readDatabaseEnv(env: NodeJS.ProcessEnv = process.env) {
  return parseEnv(databaseEnvironment, env);
}
