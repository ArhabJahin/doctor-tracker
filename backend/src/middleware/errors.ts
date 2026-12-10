import { STATUS_CODES } from "node:http";
import type { ErrorRequestHandler, RequestHandler } from "express";

export class ApiError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

export const notFound: RequestHandler = (_request, response) => {
  response.status(404).json({ error: { message: "Route not found" } });
};

export const handleError: ErrorRequestHandler = (error: unknown, _request, response, next) => {
  if (response.headersSent) {
    next(new Error("API response failed after headers were sent"));
    return;
  }

  if (error instanceof ApiError) {
    response.status(error.status).json({ error: { message: error.message } });
    return;
  }

  const status = error instanceof Error && "status" in error ? error.status : undefined;

  if (typeof status === "number" && Number.isInteger(status) && status >= 400 && status < 500) {
    response.status(status).json({ error: { message: STATUS_CODES[status] ?? "Request failed" } });
    return;
  }

  console.error("Unexpected API request failure");
  response.status(500).json({ error: { message: "Internal Server Error" } });
};
