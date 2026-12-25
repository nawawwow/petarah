const JAKARTA_TIMEZONE = "Asia/Jakarta";

export interface CalendarDate {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
}

/**
 * Extracts today's calendar date in Asia/Jakarta regardless of server host TZ.
 */
export function getJakartaDate(now: Date = new Date()): CalendarDate {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: JAKARTA_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);

  const year = Number(parts.find((p) => p.type === "year")?.value);
  const month = Number(parts.find((p) => p.type === "month")?.value);
  const day = Number(parts.find((p) => p.type === "day")?.value);
  return { year, month, day };
}

export function parseIsoDate(dateString: string): CalendarDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateString.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (
    probe.getUTCFullYear() !== year ||
    probe.getUTCMonth() + 1 !== month ||
    probe.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

export function computeCompletedAge(
  dob: CalendarDate,
  reference: CalendarDate,
): number {
  let age = reference.year - dob.year;
  const beforeBirthday =
    reference.month < dob.month ||
    (reference.month === dob.month && reference.day < dob.day);
  if (beforeBirthday) {
    age -= 1;
  }
  return age;
}

export function isAdult18Plus(
  isoDateOfBirth: string,
  now: Date = new Date(),
): boolean {
  const dob = parseIsoDate(isoDateOfBirth);
  if (!dob) return false;
  const todayJakarta = getJakartaDate(now);
  return computeCompletedAge(dob, todayJakarta) >= 18;
}

export function computeAgeOnJuly1(
  isoDateOfBirth: string,
  rulesYear = 2027,
): number {
  const dob = parseIsoDate(isoDateOfBirth);
  if (!dob) {
    throw new Error("Invalid ISO date of birth");
  }
  return computeCompletedAge(dob, { year: rulesYear, month: 7, day: 1 });
}
