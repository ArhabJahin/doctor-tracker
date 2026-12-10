import { z } from "zod";

export const maxAnalyticsDays = 366;
const dayMilliseconds = 86_400_000;
const format = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });
const tickFormat = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" });

export type AnalyticsDates = { dateFrom: string; dateTo: string };
export type Duration = 7 | 30 | 90;
export type RangeSelection = { preset: Duration | "custom"; dates: AnalyticsDates };

function utcMidnight(date: string) {
  return new Date(`${date}T00:00:00.000Z`);
}

export function presetDates(days: Duration, dateTo: string): AnalyticsDates {
  const start = new Date(utcMidnight(dateTo).getTime() - (days - 1) * dayMilliseconds);
  return { dateFrom: start.toISOString().slice(0, 10), dateTo };
}

export function rangeError({ dateFrom, dateTo }: AnalyticsDates) {
  const day = z.iso.date();
  if (!day.safeParse(dateFrom).success || !day.safeParse(dateTo).success) return "Choose a start date and an end date.";
  if (dateFrom > dateTo) return "The end date must be on or after the start date.";
  if (utcMidnight(dateTo).getTime() - utcMidnight(dateFrom).getTime() >= maxAnalyticsDays * dayMilliseconds) {
    return `Choose a range of ${maxAnalyticsDays} days or fewer.`;
  }
  return "";
}

export function formatRange({ dateFrom, dateTo }: AnalyticsDates) {
  return format.formatRange(utcMidnight(dateFrom), utcMidnight(dateTo));
}

export function formatAnalyticsDate(date: string) {
  return format.format(utcMidnight(date));
}

export function formatAnalyticsTick(date: string) {
  return tickFormat.format(utcMidnight(date));
}
