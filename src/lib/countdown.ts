/** Saturday 16 January 2027, 00:00 Africa/Lagos. */
export const PRESIDENTIAL_AT = Date.parse("2027-01-16T00:00:00+01:00");

export type TimeLeft = {
  done: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

export function partsLeft(now: number, target = PRESIDENTIAL_AT): TimeLeft {
  if (now >= target) return { done: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  const total = Math.floor((target - now) / 1000);
  return {
    done: false,
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}
