import { useState } from "react";
import {
  Bell,
  Check,
  Info,
  Keyboard,
  ListChecks,
  Monitor,
  Moon,
  Palette,
  RotateCcw,
  Settings as SettingsIcon,
  Sun,
  Timer,
} from "lucide-react";

import { Button } from "../../components";
import { useTodoContext } from "../../context/TodoContext";
import { KEYBOARD_SHORTCUTS } from "../../hooks/useKeyboardShortcuts";
import { ACCENT_COLORS } from "../../hooks/useSettingsLogic";
import { showSuccessAlert } from "../../sweetalert";

const SettingsPage = () => {
  const { settings, resolvedTheme, updateSettings, resetSettings, pomodoro, t } =
    useTodoContext();

  const [draftPomodoro, setDraftPomodoro] = useState({
    focus: pomodoro.durations.focus,
    shortBreak: pomodoro.durations.shortBreak,
    longBreak: pomodoro.durations.longBreak,
    longBreakInterval: pomodoro.longBreakInterval,
  });
  const [notifFeedback, setNotifFeedback] = useState("");

  const themeModes = [
    { id: "light", label: t("themeLight"), icon: Sun },
    { id: "dark", label: t("themeDark"), icon: Moon },
    { id: "system", label: t("themeSystem"), icon: Monitor },
  ];

  const handleSavePomodoroSettings = async (event) => {
    event.preventDefault();
    const [savedDurations, savedInterval] = await Promise.all([
      pomodoro.updateDurations({
        focus: draftPomodoro.focus,
        shortBreak: draftPomodoro.shortBreak,
        longBreak: draftPomodoro.longBreak,
      }),
      pomodoro.updateLongBreakInterval(draftPomodoro.longBreakInterval),
    ]);
    if (savedDurations != null && savedInterval != null) {
      showSuccessAlert(t("alertProductivitySaved"));
    }
  };

  const handleNotificationToggle = async () => {
    const result = await pomodoro.toggleNotifications();
    if (result.permission === "unsupported") {
      setNotifFeedback(t("pomoNotifUnsupported"));
      return;
    }
    if (result.permission === "denied") {
      setNotifFeedback(t("pomoNotifDenied"));
      return;
    }
    setNotifFeedback("");
  };

  const handleResetAll = async () => {
    const [resetRes, savedDurations, savedInterval, savedAuto, savedSound] =
      await Promise.all([
        resetSettings(),
        pomodoro.updateDurations({ focus: 25, shortBreak: 5, longBreak: 15 }),
        pomodoro.updateLongBreakInterval(4),
        pomodoro.setAutoSwitch(false),
        pomodoro.setSoundEnabled(true),
      ]);
    if (
      resetRes != null &&
      savedDurations != null &&
      savedInterval != null &&
      savedAuto !== null &&
      savedSound !== null
    ) {
      setDraftPomodoro({
        focus: 25,
        shortBreak: 5,
        longBreak: 15,
        longBreakInterval: 4,
      });
      showSuccessAlert(t("alertSettingsReset"));
    }
  };

  return (
    <div className="container mx-auto w-full min-w-0 p-3 sm:p-4 lg:p-6">
      <div className="mx-auto max-w-5xl space-y-5">
        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <SettingsIcon className="w-5 h-5" />
            </span>
            <div>
              <h2 className="m-0 text-lg font-bold text-slate-900">
                {t("settingsHeading")}
              </h2>
              <p className="m-0 text-xs text-slate-500">
                {t("settingsSubheading")}
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="menu"
            onClick={handleResetAll}
            className="text-xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t("resetAllSettings")}
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
          {/* 1. General */}
          <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <SettingsIcon className="w-4 h-4 text-blue-600" />
              <h3 className="m-0 text-base font-bold text-slate-900">
                {t("general")}
              </h3>
            </div>

            <div className="space-y-3">
              <div>
                <label
                  htmlFor="setting-app-name"
                  className="block text-xs font-semibold text-slate-600 mb-1"
                >
                  {t("appNameLabel")}
                </label>
                <input
                  id="setting-app-name"
                  type="text"
                  maxLength={30}
                  value={settings.appName}
                  onChange={(e) => updateSettings({ appName: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="setting-language"
                    className="block text-xs font-semibold text-slate-600 mb-1"
                  >
                    {t("languageLabel")}
                  </label>
                  <select
                    id="setting-language"
                    value={settings.language}
                    onChange={(e) =>
                      updateSettings({ language: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none cursor-pointer"
                  >
                    <option value="en">English</option>
                    <option value="vi">Tiếng Việt</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="setting-date-format"
                    className="block text-xs font-semibold text-slate-600 mb-1"
                  >
                    {t("dateFormatLabel")}
                  </label>
                  <select
                    id="setting-date-format"
                    value={settings.dateFormat}
                    onChange={(e) =>
                      updateSettings({ dateFormat: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none cursor-pointer"
                  >
                    <option value="MMM D, YYYY">Dec 15, 2026</option>
                    <option value="DD/MM/YYYY">15/12/2026</option>
                    <option value="YYYY-MM-DD">2026-12-15</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="setting-week-start"
                  className="block text-xs font-semibold text-slate-600 mb-1"
                >
                  {t("firstDayOfWeekLabel")}
                </label>
                <select
                  id="setting-week-start"
                  value={settings.weekStartsOn}
                  onChange={(e) =>
                    updateSettings({ weekStartsOn: Number(e.target.value) })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none cursor-pointer"
                >
                  <option value={1}>{t("mondayLabel")}</option>
                  <option value={0}>{t("sundayLabel")}</option>
                </select>
              </div>

              <label className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-700 cursor-pointer">
                <span>{t("confirmBeforeDeleteLabel")}</span>
                <input
                  type="checkbox"
                  checked={settings.confirmBeforeDelete}
                  onChange={(e) =>
                    updateSettings({ confirmBeforeDelete: e.target.checked })
                  }
                  className="rounded border-slate-300 cursor-pointer"
                />
              </label>
            </div>
          </section>

          {/* 2. Appearance */}
          <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Palette className="w-4 h-4 text-blue-600" />
                <h3 className="m-0 text-base font-bold text-slate-900">
                  {t("appearanceTitle")}
                </h3>
              </div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {t("activeThemeLabel", {
                  theme:
                    resolvedTheme === "dark" ? t("themeDark") : t("themeLight"),
                })}
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <span className="block text-xs font-semibold text-slate-600 mb-2">
                  {t("themeModeLabel")}
                </span>
                <div
                  role="radiogroup"
                  aria-label={t("themeModeLabel")}
                  className="grid grid-cols-3 gap-2"
                >
                  {themeModes.map((item) => {
                    const Icon = item.icon;
                    const selected = settings.themeMode === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => updateSettings({ themeMode: item.id })}
                        className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                          selected
                            ? "border-blue-600 bg-blue-50 text-blue-700"
                            : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-600 mb-2">
                  {t("accentColorLabel")}
                </span>
                <div className="flex flex-wrap items-center gap-2.5">
                  {ACCENT_COLORS.map((color) => {
                    const selected = settings.accentColor === color.hex;
                    return (
                      <button
                        key={color.id}
                        type="button"
                        onClick={() =>
                          updateSettings({ accentColor: color.hex })
                        }
                        aria-label={`Select accent ${color.label}`}
                        title={color.label}
                        style={{ backgroundColor: color.hex }}
                        className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-white cursor-pointer transition-transform ${
                          selected
                            ? "border-slate-900 scale-110"
                            : "border-white shadow-xs"
                        }`}
                      >
                        {selected && <Check className="w-4 h-4" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <p className="m-0 rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-[11px] text-slate-500">
                {t("themeSessionNotice")}
              </p>
            </div>
          </section>

          {/* 3. Task Settings */}
          <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <ListChecks className="w-4 h-4 text-blue-600" />
              <h3 className="m-0 text-base font-bold text-slate-900">
                {t("taskSettingsTitle")}
              </h3>
            </div>

            <div className="space-y-3">
              <div>
                <label
                  htmlFor="setting-default-priority"
                  className="block text-xs font-semibold text-slate-600 mb-1"
                >
                  {t("defaultPriorityLabel")}
                </label>
                <select
                  id="setting-default-priority"
                  value={settings.defaultPriority}
                  onChange={(e) =>
                    updateSettings({ defaultPriority: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none cursor-pointer"
                >
                  <option value="none">{t("priorityNone")}</option>
                  <option value="low">{t("priorityLow")}</option>
                  <option value="medium">{t("priorityMedium")}</option>
                  <option value="high">{t("priorityHigh")}</option>
                </select>
              </div>

              <label className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-700 cursor-pointer">
                <span>{t("showCompletedInViewsLabel")}</span>
                <input
                  type="checkbox"
                  checked={settings.showCompletedTasks}
                  onChange={(e) =>
                    updateSettings({ showCompletedTasks: e.target.checked })
                  }
                  className="rounded border-slate-300 cursor-pointer"
                />
              </label>

              <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
                <span className="flex items-center gap-2 text-xs font-medium text-slate-700">
                  <Bell className="w-3.5 h-3.5 text-slate-500" />
                  {t("browserNotificationsLabel")}
                </span>
                <button
                  type="button"
                  onClick={handleNotificationToggle}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold border cursor-pointer ${
                    pomodoro.notificationsEnabled
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-slate-200 bg-white text-slate-600"
                  }`}
                >
                  {pomodoro.notificationsEnabled
                    ? t("enabledLabel")
                    : t("offLabel")}
                </button>
              </div>
              {notifFeedback && (
                <p className="m-0 text-[11px] text-amber-600">
                  {notifFeedback}
                </p>
              )}
            </div>
          </section>

          {/* 4. Productivity (Pomodoro) */}
          <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Timer className="w-4 h-4 text-blue-600" />
              <h3 className="m-0 text-base font-bold text-slate-900">
                {t("productivitySettingsTitle")}
              </h3>
            </div>

            <form onSubmit={handleSavePomodoroSettings} className="space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div>
                  <label
                    htmlFor="setting-pomo-focus"
                    className="block text-[11px] font-semibold text-slate-600 mb-1"
                  >
                    {t("pomoFocusMin")}
                  </label>
                  <input
                    id="setting-pomo-focus"
                    type="number"
                    min="1"
                    max="180"
                    value={draftPomodoro.focus}
                    onChange={(e) =>
                      setDraftPomodoro((prev) => ({
                        ...prev,
                        focus: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="setting-pomo-short"
                    className="block text-[11px] font-semibold text-slate-600 mb-1"
                  >
                    {t("pomoShortMin")}
                  </label>
                  <input
                    id="setting-pomo-short"
                    type="number"
                    min="1"
                    max="60"
                    value={draftPomodoro.shortBreak}
                    onChange={(e) =>
                      setDraftPomodoro((prev) => ({
                        ...prev,
                        shortBreak: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="setting-pomo-long"
                    className="block text-[11px] font-semibold text-slate-600 mb-1"
                  >
                    {t("pomoLongMin")}
                  </label>
                  <input
                    id="setting-pomo-long"
                    type="number"
                    min="1"
                    max="60"
                    value={draftPomodoro.longBreak}
                    onChange={(e) =>
                      setDraftPomodoro((prev) => ({
                        ...prev,
                        longBreak: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="setting-pomo-interval"
                    className="block text-[11px] font-semibold text-slate-600 mb-1"
                  >
                    {t("longBreakAfterLabel")}
                  </label>
                  <input
                    id="setting-pomo-interval"
                    type="number"
                    min="2"
                    max="8"
                    value={draftPomodoro.longBreakInterval}
                    onChange={(e) =>
                      setDraftPomodoro((prev) => ({
                        ...prev,
                        longBreakInterval: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="flex items-center justify-between gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <span>{t("autoSwitchSettingLabel")}</span>
                  <input
                    type="checkbox"
                    checked={pomodoro.autoSwitch}
                    onChange={(e) => pomodoro.setAutoSwitch(e.target.checked)}
                    className="rounded border-slate-300 cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <span>{t("playSoundSettingLabel")}</span>
                  <input
                    type="checkbox"
                    checked={pomodoro.soundEnabled}
                    onChange={(e) => pomodoro.setSoundEnabled(e.target.checked)}
                    className="rounded border-slate-300 cursor-pointer"
                  />
                </label>
              </div>

              <Button
                type="submit"
                variant="save"
                data-accent-bg="true"
                className="w-full text-xs py-2!"
              >
                {t("savePomodoroBtn")}
              </Button>
            </form>
          </section>

          {/* 5. Keyboard Shortcuts */}
          <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Keyboard className="w-4 h-4 text-blue-600" />
                <h3 className="m-0 text-base font-bold text-slate-900">
                  {t("shortcutsTitle")}
                </h3>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.shortcutsEnabled}
                  onChange={(e) =>
                    updateSettings({ shortcutsEnabled: e.target.checked })
                  }
                  className="rounded border-slate-300 cursor-pointer"
                />
                {t("enabledLabel")}
              </label>
            </div>

            <ul className="m-0 p-0 list-none divide-y divide-slate-100">
              {KEYBOARD_SHORTCUTS.map((item) => (
                <li
                  key={item.keys.join("+")}
                  className="py-2 flex items-center justify-between gap-3 text-xs"
                >
                  <span className="text-slate-600">
                    {t(item.descriptionKey)}
                  </span>
                  <span className="flex items-center gap-1 shrink-0">
                    {item.keys.map((k, idx) => (
                      <span
                        key={`${k}-${idx}`}
                        className="inline-flex items-center gap-1"
                      >
                        {idx > 0 && (
                          <span className="text-[10px] text-slate-400">
                            {t("shortcutThen")}
                          </span>
                        )}
                        <kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-800">
                          {k}
                        </kbd>
                      </span>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* 6. About */}
          <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-3">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Info className="w-4 h-4 text-blue-600" />
              <h3 className="m-0 text-base font-bold text-slate-900">
                {t("aboutTitle")}
              </h3>
            </div>

            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-700">
                  {t("aboutAppLabel")}
                </span>
                <span>{settings.appName || "Task_Todo"}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-700">
                  {t("aboutVersionLabel")}
                </span>
                <span>1.0.0</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-700">
                  {t("aboutStackLabel")}
                </span>
                <span>React 19 · Vite 8 · Tailwind v4 · Recharts</span>
              </div>
              <p className="m-0 pt-2 border-t border-slate-100 leading-relaxed text-slate-500">
                {t("aboutDesc")}
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
