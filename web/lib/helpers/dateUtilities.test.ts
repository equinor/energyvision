import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getEventDates } from './dateUtilities';

describe('getEventDates', () => {
  it('reads the event times as Norwegian time', () => {
    assert.deepEqual(
      getEventDates({
        date: '2027-02-03',
        startTime: '09:00',
        endTime: '10:30',
        timezone: 'Europe/Oslo',
      }),
      {
        start: '2027-02-03T08:00:00.000Z',
        end: '2027-02-03T09:30:00.000Z',
      },
    );
    assert.deepEqual(
      getEventDates({
        date: '2027-07-21',
        startTime: '09:00',
        timezone: 'Europe/Oslo',
      }),
      { start: '2027-07-21T07:00:00.000Z', end: undefined },
    );
  });

  it('returns no times for an event without a start time', () => {
    assert.deepEqual(
      getEventDates({ date: '2027-02-03', timezone: 'Europe/Oslo' }),
      { start: undefined, end: undefined },
    );
  });
});
