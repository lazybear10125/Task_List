/**
 * HabitRepository Contract
 * Expected methods:
 * - getInitialSnapshot(): Habit[]
 * - getHabits(): Promise<Habit[]>
 * - addHabit(payload): Promise<{ habits: Habit[], habit: Habit }>
 * - updateHabit(payload): Promise<{ habits: Habit[], habit: Habit | null }>
 * - deleteHabit(habitId): Promise<Habit[]>
 * - toggleHabitDate(habitId, dateKey): Promise<Habit[]>
 */
export const HABIT_REPOSITORY_METHODS = [
  "getInitialSnapshot",
  "getHabits",
  "addHabit",
  "updateHabit",
  "deleteHabit",
  "toggleHabitDate",
];
