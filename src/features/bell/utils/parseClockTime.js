// Pure utility: a time typed with a colon ("3:20", "12:05 pm") shows the clock
// tower. Returns { hour, minute, label } or null. Strict on shape, so anything
// with words in it ("3:20 bell", "at 3:20") falls through to the bell or to the
// normal behaviour. A quarter-hour time rings the bell; any other only shows the
// tower (see useTypingApp).

// 3:20 | 03:5 | 12:05pm | 9:30 AM
const PATTERN = /^(\d{1,2}):(\d{1,2})\s*(am|pm)?$/i;

export function parseClockTime(input) {
  if (typeof input !== 'string') return null;

  const match = input.trim().match(PATTERN);
  if (!match) return null;

  const hour = parseInt(match[1], 10);
  const minute = parseInt(match[2], 10);
  const meridiem = match[3] ? match[3].toLowerCase() : null;

  if (minute > 59) return null;
  if (meridiem) {
    if (hour < 1 || hour > 12) return null; // 0pm, 13pm
  } else if (hour > 23) {
    return null; // a 24-hour clock stops at 23:59
  }

  return { hour, minute, label: formatLabel(hour, minute, meridiem) };
}

function formatLabel(hour, minute, meridiem) {
  const time = `${hour}:${String(minute).padStart(2, '0')}`;
  return meridiem ? `${time} ${meridiem.toUpperCase()}` : time;
}
