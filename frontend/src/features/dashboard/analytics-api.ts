import { z } from "zod";

import { readApi } from "@/lib/api-client";

import { maxAnalyticsDays, type AnalyticsDates } from "./analytics-dates";

const count = z.number().int().nonnegative();
const date = z.iso.date();
const analyticsSchema = z.object({
  allTime: z.object({ totalDoctors: count, totalPatients: count, averagePatientsPerDoctor: z.number().nonnegative() }),
  period: z.object({ dateFrom: date, dateTo: date, timezone: z.literal("UTC"), newDoctors: count, newPatients: count }),
  trends: z.array(z.object({ date, doctors: count, patients: count })).max(maxAnalyticsDays),
  topDoctors: z.object({ limit: z.number().int().positive(), rows: z.array(z.object({ doctorId: z.string(), name: z.string().nullable(), count })) }),
  conditions: z.array(z.object({ condition: z.string(), count, isRemainder: z.literal(true).optional() })),
  recentPatients: z.array(z.object({ id: z.string(), name: z.string(), doctorName: z.string().nullable(), createdAt: z.iso.datetime() })),
});

export type Analytics = z.infer<typeof analyticsSchema>;

export async function getAnalytics({ dateFrom, dateTo }: AnalyticsDates, signal: AbortSignal) {
  const query = new URLSearchParams({ dateFrom, dateTo });
  return (await readApi(`/api/v1/dashboard/analytics?${query}`, z.object({ data: analyticsSchema }), { signal })).data;
}
