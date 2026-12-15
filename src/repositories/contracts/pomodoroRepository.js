/**
 * PomodoroRepository Contract
 * Expected methods:
 * - getInitialSnapshot(): { durations, longBreakInterval, autoSwitch, soundEnabled, sessions }
 * - getState(): Promise<{ durations, longBreakInterval, autoSwitch, soundEnabled, sessions }>
 * - updateDurations(durations): Promise<{ focus, shortBreak, longBreak }>
 * - updateLongBreakInterval(interval): Promise<number>
 * - setAutoSwitch(value): Promise<boolean>
 * - setSoundEnabled(value): Promise<boolean>
 * - addSession(sessionInput): Promise<PomodoroSession[]>
 */
export const POMODORO_REPOSITORY_METHODS = [
  "getInitialSnapshot",
  "getState",
  "updateDurations",
  "updateLongBreakInterval",
  "setAutoSwitch",
  "setSoundEnabled",
  "addSession",
];
