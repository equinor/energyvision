import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { enGB, nb } from 'date-fns/locale';
import { formatInTimeZone, wallClockToDate } from './timeZone';

const OSLO = 'Europe/Oslo';

const withRuntimeTimeZone = <T>(timeZone: string, run: () => T): T => {
  const original = process.env.TZ;
  process.env.TZ = timeZone;
  try {
    return run();
  } finally {
    if (original === undefined) {
      delete process.env.TZ;
    } else {
      process.env.TZ = original;
    }
  }
};

describe('formatInTimeZone', () => {
  it('shows the wall-clock time of the given time zone', () => {
    const date = new Date('2026-12-04T12:45:00Z');

    assert.equal(
      formatInTimeZone(date, 'PPP p', OSLO, enGB),
      '4 December 2026 13:45',
    );
    assert.equal(
      formatInTimeZone(date, 'PPP p', 'America/New_York', enGB),
      '4 December 2026 07:45',
    );
    assert.equal(
      formatInTimeZone(date, 'PP p', OSLO, nb),
      '4. des. 2026 13:45',
    );
  });

  it('follows daylight saving changes', () => {
    assert.equal(
      formatInTimeZone(new Date('2026-03-29T00:59:59Z'), 'PPP p', OSLO, enGB),
      '29 March 2026 01:59',
    );
    assert.equal(
      formatInTimeZone(new Date('2026-03-29T01:00:00Z'), 'PPP p', OSLO, enGB),
      '29 March 2026 03:00',
    );
    // 02:30 occurs twice the night the clocks go back
    assert.equal(
      formatInTimeZone(new Date('2026-10-25T00:30:00Z'), 'p', OSLO, enGB),
      '02:30',
    );
    assert.equal(
      formatInTimeZone(new Date('2026-10-25T01:30:00Z'), 'p', OSLO, enGB),
      '02:30',
    );
  });

  it('does not depend on the time zone of the server or browser', () => {
    // 02:30 on this date does not exist in New York local time
    const date = new Date('2026-03-08T01:30:00Z');

    for (const runtimeTimeZone of ['America/New_York', 'Asia/Tokyo', 'UTC']) {
      assert.equal(
        withRuntimeTimeZone(runtimeTimeZone, () =>
          formatInTimeZone(date, 'PPP p', OSLO, enGB),
        ),
        '8 March 2026 02:30',
      );
    }
  });
});

describe('wallClockToDate', () => {
  const at = (month: number, day: number, hour: number, minute: number) =>
    wallClockToDate(
      { year: 2026, month, day, hour, minute, second: 0 },
      OSLO,
    ).toISOString();

  it('uses the offset in effect on that date', () => {
    assert.equal(at(2, 3, 9, 0), '2026-02-03T08:00:00.000Z');
    assert.equal(at(7, 21, 9, 0), '2026-07-21T07:00:00.000Z');
  });

  it('resolves times around daylight saving changes like TZDate did', () => {
    // 02:30 does not exist the night the clocks go forward
    assert.equal(at(3, 29, 2, 30), '2026-03-29T01:30:00.000Z');
    // 02:30 occurs twice the night the clocks go back
    assert.equal(at(10, 25, 2, 30), '2026-10-25T01:30:00.000Z');
  });

  it('does not depend on the time zone of the server or browser', () => {
    assert.equal(
      withRuntimeTimeZone('America/New_York', () => at(3, 8, 2, 30)),
      '2026-03-08T01:30:00.000Z',
    );
  });
});
