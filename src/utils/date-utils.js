const pad2 = (value) => String(value).padStart(2, "0");

export const toLocalDateKey = (value) => {
  if (!value) return "";

  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
    const [year, month, day] = value.trim().split("-").map(Number);
    const parsed = new Date(year, month - 1, day);
    if (
      parsed.getFullYear() === year &&
      parsed.getMonth() === month - 1 &&
      parsed.getDate() === day
    ) {
      return `${year}-${pad2(month)}-${pad2(day)}`;
    }
    return "";
  }

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
};

export const parseDateKey = (value) => {
  const key = toLocalDateKey(value);
  if (!key) return null;
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
};

export const isValidDateString = (value) => {
  if (value == null || String(value).trim() === "") return true;
  return toLocalDateKey(String(value).trim()) !== "";
};

export const getTodayDateKey = () => toLocalDateKey(new Date());

export const addDaysToKey = (dateValue, offsetDays = 0) => {
  const date = parseDateKey(dateValue) || new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + offsetDays);
  return toLocalDateKey(date);
};

export const addMonthsToKey = (dateValue, offsetMonths = 0) => {
  const date = parseDateKey(dateValue) || new Date();
  const targetDay = date.getDate();
  const shifted = new Date(date.getFullYear(), date.getMonth() + offsetMonths, 1);
  const maxDay = new Date(
    shifted.getFullYear(),
    shifted.getMonth() + 1,
    0,
  ).getDate();
  shifted.setDate(Math.min(targetDay, maxDay));
  return toLocalDateKey(shifted);
};

export const getOffsetDateKey = (offsetDays = 0) =>
  addDaysToKey(new Date(), offsetDays);

export const getTomorrowDateKey = () => getOffsetDateKey(1);

export const getStartOfWeekKey = (dateValue, weekStartsOn = 1) => {
  const date = parseDateKey(dateValue) || new Date();
  date.setHours(0, 0, 0, 0);
  const day = date.getDay();
  const diff = (day - weekStartsOn + 7) % 7;
  date.setDate(date.getDate() - diff);
  return toLocalDateKey(date);
};

export const getWeekDays = (
  anchorDateValue,
  weekStartsOn = 1,
  language = "en",
) => {
  const startKey = getStartOfWeekKey(anchorDateValue, weekStartsOn);
  const todayKey = getTodayDateKey();
  const locale = language === "vi" ? "vi-VN" : "en-US";
  return Array.from({ length: 7 }, (_, index) => {
    const dateKey = addDaysToKey(startKey, index);
    const parsed = parseDateKey(dateKey);
    return {
      dateKey,
      dayNumber: parsed.getDate(),
      monthIndex: parsed.getMonth(),
      year: parsed.getFullYear(),
      weekdayShort: parsed.toLocaleDateString(locale, { weekday: "short" }),
      isToday: dateKey === todayKey,
    };
  });
};

export const getMonthGridDays = (anchorDateValue, weekStartsOn = 1) => {
  const anchor = parseDateKey(anchorDateValue) || new Date();
  const year = anchor.getFullYear();
  const monthIndex = anchor.getMonth();
  const firstOfMonthKey = toLocalDateKey(new Date(year, monthIndex, 1));
  const gridStartKey = getStartOfWeekKey(firstOfMonthKey, weekStartsOn);
  const todayKey = getTodayDateKey();

  return Array.from({ length: 42 }, (_, index) => {
    const dateKey = addDaysToKey(gridStartKey, index);
    const parsed = parseDateKey(dateKey);
    return {
      dateKey,
      dayNumber: parsed.getDate(),
      monthIndex: parsed.getMonth(),
      year: parsed.getFullYear(),
      inCurrentMonth:
        parsed.getFullYear() === year && parsed.getMonth() === monthIndex,
      isToday: dateKey === todayKey,
    };
  });
};

export const getMonthDays = (anchorDateValue, language = "en") => {
  const anchor = parseDateKey(anchorDateValue) || new Date();
  const year = anchor.getFullYear();
  const monthIndex = anchor.getMonth();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const todayKey = getTodayDateKey();
  const locale = language === "vi" ? "vi-VN" : "en-US";

  return Array.from({ length: daysInMonth }, (_, index) => {
    const parsed = new Date(year, monthIndex, index + 1);
    const dateKey = toLocalDateKey(parsed);
    return {
      dateKey,
      dayNumber: index + 1,
      weekdayShort: parsed.toLocaleDateString(locale, { weekday: "short" }),
      isToday: dateKey === todayKey,
    };
  });
};

export const getDaysInRange = (startKey, count, language = "en") => {
  const todayKey = getTodayDateKey();
  const locale = language === "vi" ? "vi-VN" : "en-US";
  return Array.from({ length: count }, (_, index) => {
    const dateKey = addDaysToKey(startKey, index);
    const parsed = parseDateKey(dateKey);
    return {
      dateKey,
      dayNumber: parsed.getDate(),
      monthShort: parsed.toLocaleDateString(locale, { month: "short" }),
      weekdayShort: parsed.toLocaleDateString(locale, { weekday: "short" }),
      isToday: dateKey === todayKey,
    };
  });
};

export const diffDaysBetweenKeys = (startKey, endKey) => {
  const s = parseDateKey(startKey);
  const e = parseDateKey(endKey);
  if (!s || !e) return 0;
  const utcS = Date.UTC(s.getFullYear(), s.getMonth(), s.getDate());
  const utcE = Date.UTC(e.getFullYear(), e.getMonth(), e.getDate());
  return Math.round((utcE - utcS) / 86400000);
};

export const isOverdueDate = (dateValue, isCompleted = false) => {
  if (isCompleted) return false;
  const key = toLocalDateKey(dateValue);
  if (!key) return false;
  return key < getTodayDateKey();
};

export const formatDisplayDate = (
  dateValue,
  dateFormat = "MMM D, YYYY",
  language = "en",
) => {
  const key = toLocalDateKey(dateValue);
  if (!key) return "";
  const today = getTodayDateKey();
  const tomorrow = getTomorrowDateKey();
  if (key === today) return language === "vi" ? "Hôm nay" : "Today";
  if (key === tomorrow) return language === "vi" ? "Ngày mai" : "Tomorrow";

  const [year, month, day] = key.split("-");
  if (dateFormat === "YYYY-MM-DD") {
    return key;
  }
  if (dateFormat === "DD/MM/YYYY") {
    return `${day}/${month}/${year}`;
  }

  const locale = language === "vi" ? "vi-VN" : "en-US";
  const parsed = parseDateKey(key);
  return parsed.toLocaleDateString(locale, {
    month: "short",
    day: "numeric",
    year:
      parsed.getFullYear() !== new Date().getFullYear() ? "numeric" : undefined,
  });
};

export const formatFullDateLabel = (dateValue, language = "en") => {
  const parsed = parseDateKey(dateValue);
  if (!parsed) return "";
  const locale = language === "vi" ? "vi-VN" : "en-US";
  return parsed.toLocaleDateString(locale, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
};

export const formatMonthYearLabel = (dateValue, language = "en") => {
  const parsed = parseDateKey(dateValue);
  if (!parsed) return "";
  const locale = language === "vi" ? "vi-VN" : "en-US";
  return parsed.toLocaleDateString(locale, {
    month: "long",
    year: "numeric",
  });
};
