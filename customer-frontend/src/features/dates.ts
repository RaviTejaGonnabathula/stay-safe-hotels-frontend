// All current properties are in the Chicago time zone. Treat dates as calendar
// days, not elapsed hours, so a DST transition never changes the night count.
export function hotelToday(now = new Date()) {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Chicago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

const DAY = 86_400_000;

export function dayNumber(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return NaN;
  const date = new Date(value);
  if (
    !Number.isFinite(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  )
    return NaN;
  return date.getTime() / DAY;
}

export function nightsBetween(arrival: string, departure: string) {
  if (!arrival || !departure) return 0;
  return dayNumber(departure) - dayNumber(arrival);
}
