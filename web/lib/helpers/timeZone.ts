import { format, type Locale } from 'date-fns';

export type WallClockTime = {
  year: number;
  /** 1-12 */
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
};

const MS_PER_SECOND = 1000;

const wallClockFormatters = new Map<string, Intl.DateTimeFormat>();

const getWallClockFormatter = (timeZone: string) => {
  let formatter = wallClockFormatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    });
    wallClockFormatters.set(timeZone, formatter);
  }
  return formatter;
};

/** The wall-clock time a clock in the time zone shows at the given instant, as a UTC timestamp. */
const getWallClockAsUtc = (timestamp: number, timeZone: string) => {
  const parts: Record<string, number> = {};
  for (const { type, value } of getWallClockFormatter(timeZone).formatToParts(
    timestamp,
  )) {
    parts[type] = Number(value);
  }
  return Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
  );
};

/**
 * A Date whose local getters return its UTC fields. date-fns reads the local getters,
 * so it prints the wall-clock time stored in the UTC fields whatever time zone the
 * server or the browser is in.
 */
class WallClockDate extends Date {
  getFullYear() {
    return this.getUTCFullYear();
  }
  getMonth() {
    return this.getUTCMonth();
  }
  getDate() {
    return this.getUTCDate();
  }
  getDay() {
    return this.getUTCDay();
  }
  getHours() {
    return this.getUTCHours();
  }
  getMinutes() {
    return this.getUTCMinutes();
  }
  getSeconds() {
    return this.getUTCSeconds();
  }
  getMilliseconds() {
    return this.getUTCMilliseconds();
  }
  getTimezoneOffset() {
    return 0;
  }
}

/**
 * date-fns `format`, with the date shown as a clock in the given time zone shows it.
 *
 * Use this instead of `@date-fns/tz`: its TZDate reads the current time when constructed,
 * which Next.js does not allow in the prerendered shell. See "Time zone formatting and
 * prerendering" in the web skill.
 */
export const formatInTimeZone = (
  date: Date,
  formatString: string,
  timeZone: string,
  locale?: Locale,
) => {
  const timestamp = date.getTime();
  // Time zone offsets are whole seconds, so the milliseconds carry over unchanged
  const milliseconds =
    ((timestamp % MS_PER_SECOND) + MS_PER_SECOND) % MS_PER_SECOND;
  const wallClock = new WallClockDate(
    getWallClockAsUtc(timestamp - milliseconds, timeZone) + milliseconds,
  );
  return format(wallClock, formatString, { locale });
};

/** The instant at which a clock in the given time zone shows the wall-clock time. */
export const wallClockToDate = (
  { year, month, day, hour, minute, second }: WallClockTime,
  timeZone: string,
) => {
  const wallClockAsUtc = Date.UTC(year, month - 1, day, hour, minute, second);
  const getOffset = (timestamp: number) =>
    getWallClockAsUtc(timestamp, timeZone) - timestamp;

  // The offset at the wall-clock time read as UTC can be the one from the other side
  // of a daylight saving change, so look it up again at the first estimate.
  const estimate = wallClockAsUtc - getOffset(wallClockAsUtc);
  return new Date(wallClockAsUtc - getOffset(estimate));
};
