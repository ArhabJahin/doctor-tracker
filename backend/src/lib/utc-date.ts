export const utcDayMilliseconds = 24 * 60 * 60 * 1000;

export function utcDateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function utcMidnight(date: string) {
  return new Date(`${date}T00:00:00.000Z`);
}

export function shiftUtcDays(date: Date, days: number) {
  return new Date(date.getTime() + days * utcDayMilliseconds);
}
