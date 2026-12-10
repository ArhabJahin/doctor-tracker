import { z } from "zod";

import { shiftUtcDays, utcDateKey, utcDayMilliseconds, utcMidnight } from "../../lib/utc-date.js";

const maxDays = 366;
const defaultDays = 30;

export const analyticsQuery = z.strictObject({
  dateFrom: z.iso.date().optional(),
  dateTo: z.iso.date().optional(),
}).superRefine(({ dateFrom, dateTo }, context) => {
  if (dateFrom === undefined && dateTo === undefined) return;
  if (!dateFrom || !dateTo || dateFrom > dateTo ||
    utcMidnight(dateTo).getTime() - utcMidnight(dateFrom).getTime() >= maxDays * utcDayMilliseconds) {
    context.addIssue({ code: "custom", message: "Provide an ordered range of no more than 366 UTC calendar days." });
  }
}).transform((input) => {
  const dateTo = input.dateTo ?? utcDateKey(new Date());
  const to = utcMidnight(dateTo);
  const dateFrom = input.dateFrom ?? utcDateKey(shiftUtcDays(to, 1 - defaultDays));
  const start = utcMidnight(dateFrom);
  const endExclusive = shiftUtcDays(to, 1);

  return { dateFrom, dateTo, start, endExclusive, days: (endExclusive.getTime() - start.getTime()) / utcDayMilliseconds };
});

export type AnalyticsRange = z.output<typeof analyticsQuery>;
