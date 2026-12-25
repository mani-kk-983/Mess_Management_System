const DEFAULT_TIMEZONE = process.env.TIMEZONE || "Asia/Kolkata";

const mealWindows = {
  breakfast: { start: "08:00", end: "09:30", cost: 20 },
  lunch: { start: "12:30", end: "14:30", cost: 40 },
  snacks: { start: "17:00", end: "18:00", cost: 15 },
  dinner: { start: "20:00", end: "21:30", cost: 40 }
};

const mealPrices = Object.fromEntries(
  Object.entries(mealWindows).map(([meal, info]) => [meal, info.cost])
);

function getTimeInTimezone(date = new Date(), timeZone = DEFAULT_TIMEZONE) {
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });

  const parts = Object.fromEntries(
    formatter
      .formatToParts(date)
      .filter((p) => p.type !== "literal")
      .map((p) => [p.type, p.value])
  );

  const hour = Number(parts.hour === "24" ? 0 : parts.hour);
  const minute = Number(parts.minute);

  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour,
    minute,
    timeStr: `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`,
    minutes: hour * 60 + minute
  };
}

function getTimezoneOffsetMs(date, timeZone) {
  const tz = getTimeInTimezone(date, timeZone);
  const asUtc = Date.UTC(
    tz.year,
    tz.month - 1,
    tz.day,
    tz.hour,
    tz.minute,
    date.getUTCSeconds(),
    date.getUTCMilliseconds()
  );
  return asUtc - date.getTime();
}

function getStartOfDayInTimezone(date = new Date(), timeZone = DEFAULT_TIMEZONE) {
  const tz = getTimeInTimezone(date, timeZone);
  const midnightAsUtc = Date.UTC(tz.year, tz.month - 1, tz.day, 0, 0, 0, 0);
  const offset = getTimezoneOffsetMs(date, timeZone);
  return new Date(midnightAsUtc - offset);
}

function getCurrentMealWindow(date = new Date(), timeZone = DEFAULT_TIMEZONE) {
  const { timeStr } = getTimeInTimezone(date, timeZone);
  for (const [mealType, info] of Object.entries(mealWindows)) {
    if (timeStr >= info.start && timeStr <= info.end) {
      return { mealType, price: info.cost };
    }
  }
  return null;
}

module.exports = {
  DEFAULT_TIMEZONE,
  mealWindows,
  mealPrices,
  getTimeInTimezone,
  getStartOfDayInTimezone,
  getCurrentMealWindow
};
