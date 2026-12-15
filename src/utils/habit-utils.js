import {
  addDaysToKey,
  getTodayDateKey,
  parseDateKey,
  toLocalDateKey,
} from "./date-utils";

export const WEEKDAY_OPTIONS = [
  { value: 1, label: "Mon" },
  { value: 2, label: "Tue" },
  { value: 3, label: "Wed" },
  { value: 4, label: "Thu" },
  { value: 5, label: "Fri" },
  { value: 6, label: "Sat" },
  { value: 0, label: "Sun" },
];

export const isHabitScheduledOnDate = (habit, dateKey) => {
  if (!habit || !dateKey) return false;
  if (habit.frequency !== "custom") return true;
  const parsed = parseDateKey(dateKey);
  if (!parsed) return false;
  const days = Array.isArray(habit.daysOfWeek) ? habit.daysOfWeek : [];
  return days.includes(parsed.getDay());
};

export const getHabitDayStatus = (habit, dateKey, todayKey = getTodayDateKey()) => {
  const key = toLocalDateKey(dateKey);
  if (!key) return "rest";

  const completedSet = new Set(habit?.completedDates || []);
  if (key > todayKey) {
    return isHabitScheduledOnDate(habit, key) ? "future" : "rest";
  }

  if (completedSet.has(key)) {
    return "completed";
  }

  const createdKey = toLocalDateKey(habit?.createdAt) || todayKey;
  if (key < createdKey) {
    return "rest";
  }

  if (!isHabitScheduledOnDate(habit, key)) {
    return "rest";
  }

  if (key === todayKey) {
    return "pending";
  }

  return "missed";
};

export const calculateHabitStats = (habit, todayKey = getTodayDateKey()) => {
  const completedDates = Array.isArray(habit?.completedDates)
    ? [...new Set(habit.completedDates.map((d) => toLocalDateKey(d)).filter(Boolean))].sort()
    : [];
  const completedSet = new Set(completedDates);
  const createdKey = toLocalDateKey(habit?.createdAt) || todayKey;

  // Walk from earliest relevant date (min of createdKey or earliest completed date) up to todayKey
  const startKey =
    completedDates.length > 0 && completedDates[0] < createdKey
      ? completedDates[0]
      : createdKey;

  let scheduledUpToToday = 0;
  let completedScheduledCount = 0;
  let runningStreak = 0;
  let bestStreak = 0;

  let cursor = startKey;
  let safetyCounter = 0;
  while (cursor <= todayKey && safetyCounter < 1000) {
    safetyCounter += 1;
    const isScheduled = isHabitScheduledOnDate(habit, cursor);
    const isDone = completedSet.has(cursor);

    if (isScheduled) {
      scheduledUpToToday += 1;
      if (isDone) {
        completedScheduledCount += 1;
        runningStreak += 1;
        if (runningStreak > bestStreak) {
          bestStreak = runningStreak;
        }
      } else if (cursor < todayKey) {
        // Missed a scheduled day before today resets the active streak
        runningStreak = 0;
      }
    } else if (isDone) {
      // Manual extra check-in on non-scheduled day
      runningStreak += 1;
      if (runningStreak > bestStreak) {
        bestStreak = runningStreak;
      }
    }

    cursor = addDaysToKey(cursor, 1);
  }

  const completionRate =
    scheduledUpToToday > 0
      ? Math.round((completedScheduledCount / scheduledUpToToday) * 100)
      : 0;

  return {
    totalCompleted: completedDates.length,
    currentStreak: runningStreak,
    bestStreak,
    completionRate,
    scheduledDays: scheduledUpToToday,
  };
};
