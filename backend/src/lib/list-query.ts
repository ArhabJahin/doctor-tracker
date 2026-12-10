import { trusted } from "mongoose";
import { z } from "zod";

import { normalizePhone, normalizeSearchKey } from "./normalization.js";
import { textField } from "./request-validation.js";
import { shiftUtcDays, utcMidnight } from "./utc-date.js";

const maxOffset = 10_000;
const positiveInteger = z.string().regex(/^[1-9]\d{0,4}$/u).transform(Number);
type PageQuery = { page: number; limit: number };

export const listQuery = z.strictObject({
  q: textField(160).transform(normalizeSearchKey).optional(),
  page: positiveInteger.pipe(z.number().max(maxOffset + 1)).default(1),
  limit: positiveInteger.pipe(z.number().max(50)).default(10),
  dateFrom: z.iso.date().optional(),
  dateTo: z.iso.date().optional(),
}).refine(({ dateFrom, dateTo }) => !dateFrom || !dateTo || dateFrom <= dateTo, { path: ["dateTo"] })
  .refine((query) => listOffset(query) <= maxOffset, { path: ["page"] });

type ListQuery = z.infer<typeof listQuery>;

export const newestFirst = { createdAt: -1, _id: -1 } as const;

export function listOffset({ page, limit }: PageQuery) {
  return (page - 1) * limit;
}

export function hasNextListPage({ page, limit }: PageQuery, hasMore: boolean) {
  return hasMore && listOffset({ page: page + 1, limit }) <= maxOffset;
}

export function pagination({ page, limit }: PageQuery, total: number) {
  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
    hasNextPage: hasNextListPage({ page, limit }, page * limit < total),
  };
}

export function creationDateFilter({ dateFrom, dateTo }: Pick<ListQuery, "dateFrom" | "dateTo">) {
  if (!dateFrom && !dateTo) return undefined;

  const range: { $gte?: Date; $lt?: Date } = {};
  if (dateFrom) range.$gte = utcMidnight(dateFrom);
  if (dateTo) range.$lt = shiftUtcDays(utcMidnight(dateTo), 1);

  // The application builds the operators from validated dates.
  return trusted(range);
}

export function literalPrefix(value: string) {
  return new RegExp(`^${value.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")}`);
}

export function phonePrefixes(query: string) {
  const phone = normalizePhone(query);
  if (!/^\+?\d{1,20}$/u.test(phone)) return [];

  const prefixes = phone.startsWith("+") ? [phone] : [phone, `+${phone}`];
  return prefixes.map((prefix) => ({ phone: literalPrefix(prefix) }));
}
