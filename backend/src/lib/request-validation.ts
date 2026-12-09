import type { RequestHandler } from "express";
import { Types } from "mongoose";
import { z } from "zod";

import { ApiError } from "../middleware/errors.js";
import { normalizePhone, normalizeText, phonePattern } from "./normalization.js";

export const objectId = z.string().regex(/^[a-f\d]{24}$/iu).transform((value) => new Types.ObjectId(value));

export function textField(maxLength: number) {
  return z.string().max(maxLength * 2).transform(normalizeText).pipe(z.string().min(1).max(maxLength));
}

export const phoneField = z.string().max(60).transform(normalizePhone).pipe(z.string().regex(phonePattern));

export function readInput<T extends z.ZodType>(schema: T, input: unknown, message: string): z.output<T> {
  const result = schema.safeParse(input);
  if (!result.success) throw new ApiError(400, message);
  return result.data;
}

export const rejectQuery: RequestHandler = (request, _response, next) => {
  if (Object.keys(request.query).length !== 0) throw new ApiError(400, "Invalid query parameters");
  next();
};
