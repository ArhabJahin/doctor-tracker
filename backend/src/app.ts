import express from "express";
import helmet from "helmet";

import type { readEnv } from "./config/env.js";
import { createPrivateAuthRouter, createPublicAuthRouter } from "./features/auth/auth.routes.js";
import { configureSession } from "./features/auth/auth-session.js";
import { dashboardRouter } from "./features/dashboard/dashboard.routes.js";
import { doctorRouter } from "./features/doctors/doctor.routes.js";
import { healthRouter } from "./features/health/health.routes.js";
import { patientRouter } from "./features/patients/patient.routes.js";
import { requireAdmin, requireCsrf, requireTrustedOrigin } from "./middleware/auth.js";
import { handleError, notFound } from "./middleware/errors.js";

export function createApp(config: ReturnType<typeof readEnv>) {
  const app = express();
  const secure = config.NODE_ENV === "production";
  const session = configureSession(config.SESSION_SECRET, secure, Boolean(config.API_PROXY_SECRET));

  app.disable("x-powered-by");
  if (config.TRUSTED_PROXY_IPS.length) app.set("trust proxy", config.TRUSTED_PROXY_IPS);

  app.use(helmet());
  app.use("/api/health", healthRouter);

  const api = express.Router();
  api.use((_request, response, next) => {
    response.set("Cache-Control", "private, no-store").vary("Cookie");
    next();
  });
  api.use(requireTrustedOrigin(config.APP_ORIGIN, secure, config.API_PROXY_SECRET), express.json({ limit: "64kb" }), session.middleware);
  api.use("/auth", createPublicAuthRouter(config.SESSION_SECRET));

  const privateApi = express.Router();
  privateApi.use(requireAdmin, requireCsrf);
  privateApi.use("/auth", createPrivateAuthRouter(session.clearCookie));
  privateApi.use("/dashboard", dashboardRouter);
  privateApi.use("/doctors", doctorRouter);
  privateApi.use("/patients", patientRouter);
  api.use(privateApi);
  app.use("/api/v1", api);

  app.use(notFound);
  app.use(handleError);

  return app;
}
