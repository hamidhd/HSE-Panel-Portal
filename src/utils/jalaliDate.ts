const PERSIAN_DIGIT_MAP: Record<string, string> = {
  '۰': '0',
  '۱': '1',
  '۲': '2',
  '۳': '3',
  '۴': '4',
  '۵': '5',
  '۶': '6',
  '۷': '7',
  '۸': '8',
  '۹': '9',
  '٠': '0',
  '١': '1',
  '٢': '2',
  '٣': '3',
  '٤': '4',
  '٥': '5',
  '٦': '6',
  '٧': '7',
  '٨': '8',
  '٩': '9',
};

const MS_PER_DAY = 86_400_000;

// Official Iranian solar calendar leap breaks (Borkowski / jalaali-js)
const JALALI_BREAKS = [
  -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097,
  2192, 2262, 2324, 2394, 2456, 3178,
];

function div(a: number, b: number): number {
  return Math.trunc(a / b);
}

function mod(a: number, b: number): number {
  return a - Math.trunc(a / b) * b;
}

export function normalizeLatinDigits(input: string): string {
  return input.replace(/[۰-۹٠-٩]/g, (ch) => PERSIAN_DIGIT_MAP[ch] ?? ch);
}

function jalCal(jy: number): { leap: number; gy: number; march: number } {
  const bl = JALALI_BREAKS.length;
  const gy = jy + 621;
  let leapJ = -14;
  let jp = JALALI_BREAKS[0];
  let jump = 0;

  if (jy < jp || jy >= JALALI_BREAKS[bl - 1]) {
    throw new Error(`Invalid Jalali year: ${jy}`);
  }

  for (let i = 1; i < bl; i += 1) {
    const jm = JALALI_BREAKS[i];
    jump = jm - jp;
    if (jy < jm) break;
    leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4);
    jp = jm;
  }

  let n = jy - jp;
  leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - n === 4) {
    leapJ += 1;
  }

  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
  const march = 20 + leapJ - leapG;

  if (jump - n < 6) {
    n = n - jump + div(jump + 4, 33) * 33;
  }
  let leap = mod(mod(n + 1, 33) - 1, 4);
  if (leap === -1) leap = 4;

  return { leap, gy, march };
}

function gregorianToJdn(gy: number, gm: number, gd: number): number {
  let d =
    div((gy + div(gm - 8, 6) + 100100) * 1461, 4) +
    div(153 * mod(gm + 9, 12) + 2, 5) +
    gd -
    34840408;
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
  return d;
}

export function isJalaliLeapYear(jy: number): boolean {
  try {
    return jalCal(jy).leap === 0;
  } catch {
    return false;
  }
}

export function jalaliMonthLength(jy: number, jm: number): number {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  return isJalaliLeapYear(jy) ? 30 : 29;
}

export function isValidJalaliDate(jy: number, jm: number, jd: number): boolean {
  if (jy < 1200 || jy > 1600) return false;
  if (jm < 1 || jm > 12) return false;
  const maxDay = jalaliMonthLength(jy, jm);
  return jd >= 1 && jd <= maxDay;
}

export function jalaliToJdn(jy: number, jm: number, jd: number): number {
  const r = jalCal(jy);
  return (
    gregorianToJdn(r.gy, 3, r.march) +
    (jm - 1) * 31 -
    div(jm, 7) * (jm - 7) +
    jd -
    1
  );
}

export function getTodayTehranCalendar(): {
  year: number;
  month: number;
  day: number;
  jdn: number;
} {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Tehran',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());

  const year = Number(parts.find((p) => p.type === 'year')?.value);
  const month = Number(parts.find((p) => p.type === 'month')?.value);
  const day = Number(parts.find((p) => p.type === 'day')?.value);
  return {
    year,
    month,
    day,
    jdn: gregorianToJdn(year, month, day),
  };
}

export function getTodayJalaliLabel(): string {
  try {
    return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
      timeZone: 'Asia/Tehran',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    return '';
  }
}

export interface ParsedDateInfo {
  calendar: 'jalali' | 'gregorian';
  year: number;
  month: number;
  day: number;
  jdn: number;
  displayJalali: string;
}

function jdnToJalaliDisplay(jdn: number): string {
  // Convert JDN back to UTC Date to format cleanly in Persian calendar (Asia/Tehran midday avoids DST shifts)
  const utcMs = (jdn - 2440588) * MS_PER_DAY + 12 * 3_600_000;
  return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    timeZone: 'UTC',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(utcMs));
}

function isValidGregorianDate(gy: number, gm: number, gd: number): boolean {
  if (gy < 1900 || gy > 2200) return false;
  if (gm < 1 || gm > 12) return false;
  const check = new Date(Date.UTC(gy, gm - 1, gd));
  return (
    check.getUTCFullYear() === gy &&
    check.getUTCMonth() === gm - 1 &&
    check.getUTCDate() === gd
  );
}

/**
 * Parses either a Jalali/Shamsi date (e.g. `1405/07/15`, `۱۴۰۵-۰۷-۱۵`)
 * or a Gregorian ISO date (e.g. `2026-10-07`, `2026-10-07T08:30:00Z`)
 * into a pure calendar-day JDN without timezone/DST drift.
 */
export function parseIncidentDate(raw: string | null | undefined): ParsedDateInfo | null {
  if (!raw) return null;
  const normalized = normalizeLatinDigits(raw.trim());
  if (!normalized) return null;

  // Match YYYY/MM/DD or YYYY-MM-DD (ignoring optional trailing time part)
  const match = normalized.match(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})(?:[T\s].*)?$/);
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);

    // Jalali years in industrial records are in 1200–1600 range (never pass directly to JS Date!)
    if (year >= 1200 && year <= 1600) {
      if (!isValidJalaliDate(year, month, day)) return null;
      const jdn = jalaliToJdn(year, month, day);
      return {
        calendar: 'jalali',
        year,
        month,
        day,
        jdn,
        displayJalali: jdnToJalaliDisplay(jdn),
      };
    }

    if (year >= 1900 && year <= 2200) {
      if (!isValidGregorianDate(year, month, day)) return null;
      // If timestamp includes timezone (Z or +/-HH:MM), convert instant to Asia/Tehran local date
      if (/[T\s].*(Z|[+-]\d{2}:?\d{2})$/i.test(normalized)) {
        const instant = new Date(normalized);
        if (!Number.isNaN(instant.getTime())) {
          const parts = new Intl.DateTimeFormat('en-US', {
            timeZone: 'Asia/Tehran',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
          }).formatToParts(instant);
          const ty = Number(parts.find((p) => p.type === 'year')?.value);
          const tm = Number(parts.find((p) => p.type === 'month')?.value);
          const td = Number(parts.find((p) => p.type === 'day')?.value);
          const jdn = gregorianToJdn(ty, tm, td);
          return {
            calendar: 'gregorian',
            year: ty,
            month: tm,
            day: td,
            jdn,
            displayJalali: jdnToJalaliDisplay(jdn),
          };
        }
      }
      const jdn = gregorianToJdn(year, month, day);
      return {
        calendar: 'gregorian',
        year,
        month,
        day,
        jdn,
        displayJalali: jdnToJalaliDisplay(jdn),
      };
    }
  }

  // Fallback for full ISO timestamp with other separators
  const fallback = new Date(normalized);
  if (!Number.isNaN(fallback.getTime()) && fallback.getUTCFullYear() >= 1900) {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Tehran',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(fallback);
    const ty = Number(parts.find((p) => p.type === 'year')?.value);
    const tm = Number(parts.find((p) => p.type === 'month')?.value);
    const td = Number(parts.find((p) => p.type === 'day')?.value);
    const jdn = gregorianToJdn(ty, tm, td);
    return {
      calendar: 'gregorian',
      year: ty,
      month: tm,
      day: td,
      jdn,
      displayJalali: jdnToJalaliDisplay(jdn),
    };
  }

  return null;
}

/**
 * Computes exact elapsed calendar days between `lastAccidentDate` (Jalali or Gregorian)
 * and today in `Asia/Tehran`. Returns null if the date is invalid or in the future.
 */
export function calculateSafeDaysFromDate(
  lastAccidentDate: string | null | undefined
): number | null {
  const parsed = parseIncidentDate(lastAccidentDate);
  if (!parsed) return null;
  const today = getTodayTehranCalendar();
  const diff = today.jdn - parsed.jdn;
  if (diff < 0) return null;
  return diff;
}

/**
 * Returns the exact safe man-days count, preferring calculation from `lastAccidentDate`
 * whenever a valid non-future date is provided (preventing stale or miscomputed values).
 */
export function resolveSafeManDays(
  safeManDays: number | null | undefined,
  lastAccidentDate: string | null | undefined
): number | null {
  const computed = calculateSafeDaysFromDate(lastAccidentDate);
  if (computed !== null) return computed;
  if (typeof safeManDays === 'number' && Number.isFinite(safeManDays) && safeManDays >= 0) {
    return Math.floor(safeManDays);
  }
  return null;
}
