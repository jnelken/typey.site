import { describe, it, expect } from '@jest/globals';
import { parseClockTime } from '@/features/bell/utils/parseClockTime';

describe('parseClockTime', () => {
  it.each([
    ['3:20', { hour: 3, minute: 20, label: '3:20' }],
    ['3:5', { hour: 3, minute: 5, label: '3:05' }],
    ['0:00', { hour: 0, minute: 0, label: '0:00' }],
    ['23:59', { hour: 23, minute: 59, label: '23:59' }],
    ['12:05pm', { hour: 12, minute: 5, label: '12:05 PM' }],
    ['9:30 AM', { hour: 9, minute: 30, label: '9:30 AM' }],
    ['  7:45  ', { hour: 7, minute: 45, label: '7:45' }],
  ])('"%s" shows the tower', (text, expected) => {
    expect(parseClockTime(text)).toEqual(expected);
  });

  it.each([
    ['3:60'],
    ['24:00'],
    ['0:30pm'],
    ['13:00pm'],
    ['3:20 bell'],
    ['at 3:20'],
    ['3:20:10'],
    ['3 20'],
    ['3:'],
    [':20'],
    ['1+2'],
    ['1:15 o clock'],
    ['hello'],
    [''],
  ])('"%s" is not a clock time', text => {
    expect(parseClockTime(text)).toBeNull();
  });

  it('returns null for non-strings', () => {
    expect(parseClockTime(undefined)).toBeNull();
    expect(parseClockTime(315)).toBeNull();
  });
});
