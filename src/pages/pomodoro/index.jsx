import { useMemo, useState } from "react";
import {
  Bell,
  BellOff,
  CheckCircle2,
  Clock,
  Coffee,
  Link2,
  Pause,
  Play,
  RotateCcw,
  Settings2,
  Timer,
  Volume2,
  VolumeX,
} from "lucide-react";

import { Button } from "../../components";
import { useTodoContext } from "../../context/TodoContext";
import { flattenTasks } from "../../utils/task-selectors";

const MODE_CONFIG = [
  { id: "focus", labelKey: "pomoFocus", icon: Timer },
  { id: "shortBreak", labelKey: "pomoShortBreak", icon: Coffee },
  { id: "longBreak", labelKey: "pomoLongBreak", icon: Coffee },
];

const formatCountdown = (totalSeconds) => {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

const PomodoroPage = () => {
  const { groups, pomodoro, t, settings } = useTodoContext();
  const {
    durations,
    mode,
    secondsLeft,
    totalModeSeconds,
    isRunning,
    hasStarted,
    autoSwitch,
    setAutoSwitch,
    soundEnabled,
    setSoundEnabled,
    notificationsEnabled,
    toggleNotifications,
    linkedTaskId,
    setLinkedTaskId,
    activeLinkedTask,
    sessions,
    focusCycleCount,
    pomodoroStats,
    startOrResume,
    pauseTimer,
    resetTimer,
    switchMode,
    updateDurations,
  } = pomodoro;

  const [draftDurations, setDraftDurations] = useState(durations);
  const [notifStatusMessage, setNotifStatusMessage] = useState("");
  const locale = settings?.language === "vi" ? "vi-VN" : "en-US";

  const activeTasks = useMemo(
    () => flattenTasks(groups).filter((task) => !task.isCompleted),
    [groups],
  );

  const progressRatio =
    totalModeSeconds > 0
      ? Math.min(
          1,
          Math.max(0, (totalModeSeconds - secondsLeft) / totalModeSeconds),
        )
      : 0;
  const circleRadius = 86;
  const circumference = 2 * Math.PI * circleRadius;
  const strokeDashoffset = circumference * (1 - progressRatio);

  const handleSaveDurations = (event) => {
    event.preventDefault();
    updateDurations(draftDurations);
  };

  const handleNotificationToggle = async () => {
    const result = await toggleNotifications();
    if (result.permission === "unsupported") {
      setNotifStatusMessage(t("pomoNotifUnsupported"));
      return;
    }
    if (result.permission === "denied") {
      setNotifStatusMessage(t("pomoNotifDenied"));
      return;
    }
    setNotifStatusMessage("");
  };

  const activeModeLabel = t(
    MODE_CONFIG.find((m) => m.id === mode)?.labelKey || "pomoFocus",
  );

  return (
    <div className="container mx-auto w-full min-w-0 p-3 sm:p-4 lg:p-6 space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {MODE_CONFIG.map((item) => {
              const Icon = item.icon;
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchMode(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold border cursor-pointer transition-colors ${
                    active
                      ? "border-blue-600 bg-blue-50 text-blue-700"
                      : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {t(item.labelKey)}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col items-center justify-center py-2">
            <div className="relative flex items-center justify-center w-52 h-52">
              <svg className="w-52 h-52 -rotate-90" viewBox="0 0 200 200">
                <circle
                  cx="100"
                  cy="100"
                  r={circleRadius}
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth="10"
                />
                <circle
                  cx="100"
                  cy="100"
                  r={circleRadius}
                  fill="none"
                  stroke={mode === "focus" ? "#2563eb" : "#059669"}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-[stroke-dashoffset] duration-300"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span
                  data-testid="pomodoro-countdown"
                  className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 tabular-nums"
                >
                  {formatCountdown(secondsLeft)}
                </span>
                <span className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {activeModeLabel} ·{" "}
                  {t("pomoCycle", {
                    count: focusCycleCount + (mode === "focus" ? 1 : 0),
                  })}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            {isRunning ? (
              <Button
                type="button"
                variant="edit"
                onClick={pauseTimer}
                className="min-w-28"
              >
                <Pause className="w-4 h-4" />
                {t("pomoPause")}
              </Button>
            ) : (
              <Button
                type="button"
                variant="add"
                onClick={startOrResume}
                className="min-w-28"
              >
                <Play className="w-4 h-4" />
                {hasStarted ? t("pomoResume") : t("pomoStart")}
              </Button>
            )}

            <Button type="button" variant="cancel" onClick={resetTimer}>
              <RotateCcw className="w-4 h-4" />
              {t("reset")}
            </Button>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2">
            <label
              htmlFor="pomodoro-linked-task"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-700"
            >
              <Link2 className="w-3.5 h-3.5 text-blue-600" />
              {t("pomoLinkTaskLabel")}
            </label>
            <select
              id="pomodoro-linked-task"
              value={linkedTaskId}
              onChange={(e) => setLinkedTaskId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none cursor-pointer"
            >
              <option value="">{t("pomoNoTaskSelected")}</option>
              {activeTasks.map((task) => (
                <option key={task.id} value={task.id}>
                  [{task.groupTitle}] {task.title}
                </option>
              ))}
            </select>
            {activeLinkedTask && (
              <p className="m-0 text-xs text-slate-500">
                {t("pomoFocusingOn")}{" "}
                <strong className="text-slate-800">
                  {activeLinkedTask.title}
                </strong>{" "}
                ({activeLinkedTask.groupTitle})
              </p>
            )}
          </div>

          <p className="m-0 text-center text-[11px] text-slate-400">
            {t("pomoTabNotice")}
          </p>
        </section>

        <aside className="lg:col-span-5 space-y-5">
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <p className="m-0 text-[11px] font-semibold text-slate-500">
                {t("pomoFocusSessions")}
              </p>
              <p className="m-0 mt-1 text-xl font-bold text-slate-900">
                {pomodoroStats.totalFocusSessions}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <p className="m-0 text-[11px] font-semibold text-slate-500">
                {t("pomoTotalFocused")}
              </p>
              <p className="m-0 mt-1 text-xl font-bold text-blue-600">
                {pomodoroStats.totalFocusMinutes}m
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <p className="m-0 text-[11px] font-semibold text-slate-500">
                {t("pomoTodayFocus")}
              </p>
              <p className="m-0 mt-1 text-xl font-bold text-emerald-600">
                {pomodoroStats.todayFocusMinutes}m
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
              <Settings2 className="w-4 h-4 text-slate-600" />
              <h2 className="m-0 text-sm font-bold text-slate-900">
                {t("pomoPreferences")}
              </h2>
            </div>

            <form onSubmit={handleSaveDurations} className="space-y-3">
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label
                    htmlFor="pomo-focus-min"
                    className="block text-[11px] font-semibold text-slate-600 mb-1"
                  >
                    {t("pomoFocusMin")}
                  </label>
                  <input
                    id="pomo-focus-min"
                    type="number"
                    min="1"
                    max="180"
                    value={draftDurations.focus}
                    onChange={(e) =>
                      setDraftDurations((prev) => ({
                        ...prev,
                        focus: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label
                    htmlFor="pomo-short-min"
                    className="block text-[11px] font-semibold text-slate-600 mb-1"
                  >
                    {t("pomoShortMin")}
                  </label>
                  <input
                    id="pomo-short-min"
                    type="number"
                    min="1"
                    max="60"
                    value={draftDurations.shortBreak}
                    onChange={(e) =>
                      setDraftDurations((prev) => ({
                        ...prev,
                        shortBreak: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label
                    htmlFor="pomo-long-min"
                    className="block text-[11px] font-semibold text-slate-600 mb-1"
                  >
                    {t("pomoLongMin")}
                  </label>
                  <input
                    id="pomo-long-min"
                    type="number"
                    min="1"
                    max="60"
                    value={draftDurations.longBreak}
                    onChange={(e) =>
                      setDraftDurations((prev) => ({
                        ...prev,
                        longBreak: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <Button
                type="submit"
                variant="save"
                className="w-full text-xs py-1.5!"
              >
                {t("pomoApplyDurations")}
              </Button>
            </form>

            <div className="space-y-2.5 pt-2 border-t border-slate-100">
              <label className="flex items-center justify-between gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <span>{t("pomoAutoSwitch")}</span>
                <input
                  type="checkbox"
                  checked={autoSwitch}
                  onChange={(e) => setAutoSwitch(e.target.checked)}
                  className="rounded border-slate-300 cursor-pointer"
                />
              </label>

              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-700">
                  {t("pomoSound")}
                </span>
                <button
                  type="button"
                  onClick={() => setSoundEnabled((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold border cursor-pointer ${
                    soundEnabled
                      ? "border-blue-200 bg-blue-50 text-blue-700"
                      : "border-slate-200 bg-slate-50 text-slate-500"
                  }`}
                >
                  {soundEnabled ? (
                    <>
                      <Volume2 className="w-3.5 h-3.5" />
                      {t("onLabel")}
                    </>
                  ) : (
                    <>
                      <VolumeX className="w-3.5 h-3.5" />
                      {t("offLabel")}
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-700">
                  {t("pomoNotifications")}
                </span>
                <button
                  type="button"
                  onClick={handleNotificationToggle}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold border cursor-pointer ${
                    notificationsEnabled
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-slate-200 bg-slate-50 text-slate-500"
                  }`}
                >
                  {notificationsEnabled ? (
                    <>
                      <Bell className="w-3.5 h-3.5" />
                      {t("enabledLabel")}
                    </>
                  ) : (
                    <>
                      <BellOff className="w-3.5 h-3.5" />
                      {t("offLabel")}
                    </>
                  )}
                </button>
              </div>
              {notifStatusMessage && (
                <p className="m-0 text-[11px] text-amber-600">
                  {notifStatusMessage}
                </p>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-600" />
                <h2 className="m-0 text-sm font-bold text-slate-900">
                  {t("pomoSessionHistory", { count: sessions.length })}
                </h2>
              </div>
            </div>

            {sessions.length === 0 ? (
              <p className="m-0 py-4 text-center text-xs text-slate-400">
                {t("pomoNoHistory")}
              </p>
            ) : (
              <ul className="m-0 p-0 list-none space-y-2 max-h-60 overflow-y-auto">
                {sessions.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="m-0 font-semibold text-slate-800 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>
                          {t(
                            MODE_CONFIG.find((m) => m.id === item.mode)
                              ?.labelKey || "pomoFocus",
                          )}{" "}
                          ({item.durationMinutes}m)
                        </span>
                      </p>
                      {item.taskTitle && (
                        <p className="m-0 mt-0.5 text-[11px] text-slate-500 truncate">
                          {item.taskTitle}
                        </p>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400 shrink-0">
                      {new Date(item.completedAt).toLocaleTimeString(locale, {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default PomodoroPage;
