import { Router } from "express";

import { dashboardAnalytics } from "./dashboard.controller.js";

export const dashboardRouter = Router();
dashboardRouter.get("/analytics", dashboardAnalytics);
