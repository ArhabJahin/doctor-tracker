import type { RequestHandler } from "express";

import { readInput } from "../../lib/request-validation.js";
import { getDashboardAnalytics } from "./dashboard.service.js";
import { analyticsQuery } from "./dashboard.validation.js";

export const dashboardAnalytics: RequestHandler = async (request, response) => {
  const range = readInput(analyticsQuery, request.query, "Provide both UTC dates in YYYY-MM-DD order, with a range of up to 366 days.");
  response.json({ data: await getDashboardAnalytics(range) });
};
