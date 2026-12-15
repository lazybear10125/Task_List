/**
 * SettingsRepository Contract
 * Expected methods:
 * - getInitialSnapshot(): Settings
 * - getSettings(): Promise<Settings>
 * - updateSettings(partial): Promise<Settings>
 * - resetSettings(): Promise<Settings>
 */
export const SETTINGS_REPOSITORY_METHODS = [
  "getInitialSnapshot",
  "getSettings",
  "updateSettings",
  "resetSettings",
];
