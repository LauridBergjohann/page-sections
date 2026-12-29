import type { TimelineDate } from './types.js';
export function utc(year: number, month = 1, date = 1) {
  const value = new Date(0);
  value.setUTCFullYear(year, month - 1, date);
  return value.getTime();
}

/** Strict parsing, including leap days; no timezone or Date.parse implementation dependence. */
export function parseTimelineDate(value: TimelineDate | undefined): number | undefined {
  if (typeof value !== 'string' || !/^\d{4}(?:-\d{2}(?:-\d{2})?)?$/.test(value)) return;
  const [year, month = 1, date = 1] = value.split('-').map(Number);
  if (year < 1 || month < 1 || month > 12 || date < 1 || date > 31) return;
  const result = utc(year, month, date);
  const check = new Date(result);
  if (check.getUTCMonth() !== month - 1 || check.getUTCDate() !== date) return;
  return result;
}
