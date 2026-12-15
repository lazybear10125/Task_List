import { useMemo, useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Clock,
  Flame,
  ListTodo,
  Timer,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { useTodoContext } from "../../context/TodoContext";
import {
  addDaysToKey,
  getStartOfWeekKey,
  getTodayDateKey,
  isOverdueDate,
  toLocalDateKey,
} from "../../utils/date-utils";
import { calculateHabitStats } from "../../utils/habit-utils";
import { flattenTasks } from "../../utils/task-selectors";

const PRIORITY_COLORS = {
  high: "#dc2626",
  medium: "#d97706",
  low: "#2563eb",
  none: "#94a3b8",
};

const StatisticsPage = () => {
  const { groups, pomodoro, habitsState, settings, t } = useTodoContext();
  const { sessions } = pomodoro;
  const { habits } = habitsState;
  const weekStartsOn = settings?.weekStartsOn ?? 1;

  const [dateRange, setDateRange] = useState("7d");
  const [trendGranularity, setTrendGranularity] = useState("day");

  const dateRangeOptions = [
    { value: "7d", label: t("statsRange7d") },
    { value: "30d", label: t("statsRange30d") },
    { value: "month", label: t("statsRangeMonth") },
    { value: "all", label: t("statsRangeAll") },
  ];

  const granularityLabels = {
    day: t("viewDay"),
    week: t("viewWeek"),
    month: t("viewMonth"),
  };

  const todayKey = getTodayDateKey();

  const rangeStartKey = useMemo(() => {
    if (dateRange === "7d") return addDaysToKey(todayKey, -6);
    if (dateRange === "30d") return addDaysToKey(todayKey, -29);
    if (dateRange === "month") return `${todayKey.slice(0, 7)}-01`;
    return "";
  }, [dateRange, todayKey]);

  const isInRange = (dateValue) => {
    const key = toLocalDateKey(dateValue);
    if (!key) return false;
    if (!rangeStartKey) return true;
    return key >= rangeStartKey && key <= todayKey;
  };

  const allTasks = useMemo(() => flattenTasks(groups), [groups]);

  const taskSummary = useMemo(() => {
    const total = allTasks.length;
    const completed = allTasks.filter((task) => task.isCompleted).length;
    const incomplete = total - completed;
    const overdue = allTasks.filter((task) =>
      isOverdueDate(task.dueDate, task.isCompleted),
    ).length;
    const completionRate =
      total > 0 ? Math.round((completed / total) * 100) : 0;

    return {
      total,
      completed,
      incomplete,
      overdue,
      completionRate,
    };
  }, [allTasks]);

  const groupDistribution = useMemo(() => {
    return groups.map((group) => {
      const tasks = allTasks.filter(
        (task) => String(task.groupId) === String(group.id),
      );
      const completed = tasks.filter((task) => task.isCompleted).length;
      const incomplete = tasks.length - completed;
      return {
        name: group.title,
        total: tasks.length,
        completed,
        incomplete,
      };
    });
  }, [groups, allTasks]);

  const priorityDistribution = useMemo(() => {
    const counts = { high: 0, medium: 0, low: 0, none: 0 };
    for (const task of allTasks) {
      const key = PRIORITY_COLORS[task.priority] ? task.priority : "none";
      counts[key] += 1;
    }
    return [
      {
        name: t("priorityHigh"),
        key: "high",
        value: counts.high,
        color: PRIORITY_COLORS.high,
      },
      {
        name: t("priorityMedium"),
        key: "medium",
        value: counts.medium,
        color: PRIORITY_COLORS.medium,
      },
      {
        name: t("priorityLow"),
        key: "low",
        value: counts.low,
        color: PRIORITY_COLORS.low,
      },
      {
        name: t("priorityNone"),
        key: "none",
        value: counts.none,
        color: PRIORITY_COLORS.none,
      },
    ].filter((item) => item.value > 0);
  }, [allTasks, t]);

  const completionTrend = useMemo(() => {
    const bucketMap = new Map();
    const completedWithDates = allTasks.filter(
      (task) => task.isCompleted && task.completedAt && isInRange(task.completedAt),
    );

    for (const task of completedWithDates) {
      const dateKey = toLocalDateKey(task.completedAt);
      if (!dateKey) continue;

      let bucketKey = dateKey;
      let label = dateKey.slice(5);
      if (trendGranularity === "week") {
        bucketKey = getStartOfWeekKey(dateKey, weekStartsOn);
        label = `${t("viewWeek")} ${bucketKey.slice(5)}`;
      } else if (trendGranularity === "month") {
        bucketKey = dateKey.slice(0, 7);
        label = bucketKey;
      }

      const prev = bucketMap.get(bucketKey) || {
        bucketKey,
        label,
        completed: 0,
      };
      prev.completed += 1;
      bucketMap.set(bucketKey, prev);
    }

    return Array.from(bucketMap.values()).sort((a, b) =>
      a.bucketKey.localeCompare(b.bucketKey),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allTasks, trendGranularity, rangeStartKey, todayKey, weekStartsOn, t]);

  const pomodoroMetrics = useMemo(() => {
    const focusSessions = sessions.filter(
      (s) => s.mode === "focus" && isInRange(s.dateKey || s.completedAt),
    );
    const totalSeconds = focusSessions.reduce(
      (sum, s) => sum + (s.durationSeconds || 0),
      0,
    );
    const byDayMap = new Map();

    for (const s of focusSessions) {
      const key = toLocalDateKey(s.dateKey || s.completedAt);
      if (!key) continue;
      const prev = byDayMap.get(key) || {
        dateKey: key,
        label: key.slice(5),
        minutes: 0,
        sessions: 0,
      };
      prev.minutes += Math.round((s.durationSeconds || 0) / 60);
      prev.sessions += 1;
      byDayMap.set(key, prev);
    }

    return {
      sessionCount: focusSessions.length,
      totalMinutes: Math.round(totalSeconds / 60),
      dailySeries: Array.from(byDayMap.values()).sort((a, b) =>
        a.dateKey.localeCompare(b.dateKey),
      ),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessions, rangeStartKey, todayKey]);

  const habitMetrics = useMemo(() => {
    const items = habits.map((habit) => {
      const stats = calculateHabitStats(habit, todayKey);
      const completionsInRange = (habit.completedDates || []).filter((d) =>
        isInRange(d),
      ).length;

      return {
        id: habit.id,
        name: habit.name,
        color: habit.color,
        currentStreak: stats.currentStreak,
        bestStreak: stats.bestStreak,
        completionRate: stats.completionRate,
        totalCompleted: stats.totalCompleted,
        completionsInRange,
      };
    });

    const avgRate =
      items.length > 0
        ? Math.round(
            items.reduce((sum, item) => sum + item.completionRate, 0) /
              items.length,
          )
        : 0;
    const topStreak =
      items.length > 0
        ? Math.max(...items.map((item) => item.currentStreak))
        : 0;

    return {
      items,
      avgRate,
      topStreak,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [habits, todayKey, rangeStartKey]);

  return (
    <div className="container mx-auto w-full min-w-0 p-3 sm:p-4 lg:p-6 space-y-5">
      <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <BarChart3 className="w-5 h-5 text-blue-600" />
          <div>
            <h2 className="m-0 text-base sm:text-lg font-bold text-slate-900">
              {t("statsTitle")}
            </h2>
            <p className="m-0 text-xs text-slate-500">{t("statsSubtitle")}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="stats-date-range"
            className="text-xs font-semibold text-slate-500"
          >
            {t("statsPeriodLabel")}
          </label>
          <select
            id="stats-date-range"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none cursor-pointer"
          >
            {dateRangeOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="m-0 text-xs font-medium text-slate-500 flex items-center gap-1.5">
            <ListTodo className="w-3.5 h-3.5 text-slate-400" />
            {t("statsTotalTasks")}
          </p>
          <p className="m-0 mt-1.5 text-2xl font-bold text-slate-900">
            {taskSummary.total}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="m-0 text-xs font-medium text-slate-500 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            {t("statsCompleted")}
          </p>
          <p className="m-0 mt-1.5 text-2xl font-bold text-emerald-600">
            {taskSummary.completed}
          </p>
          <p className="m-0 text-[11px] text-slate-400">
            {t("statsRemaining", { count: taskSummary.incomplete })}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="m-0 text-xs font-medium text-slate-500 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
            {t("statsOverdue")}
          </p>
          <p className="m-0 mt-1.5 text-2xl font-bold text-red-600">
            {taskSummary.overdue}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="m-0 text-xs font-medium text-slate-500">
            {t("statsCompletionRate")}
          </p>
          <p className="m-0 mt-1.5 text-2xl font-bold text-blue-600">
            {taskSummary.completionRate}%
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="m-0 text-xs font-medium text-slate-500 flex items-center gap-1.5">
            <Timer className="w-3.5 h-3.5 text-indigo-500" />
            {t("statsFocusTime")}
          </p>
          <p className="m-0 mt-1.5 text-2xl font-bold text-indigo-600">
            {pomodoroMetrics.totalMinutes}m
          </p>
          <p className="m-0 text-[11px] text-slate-400">
            {t("statsSessionsCount", { count: pomodoroMetrics.sessionCount })}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="m-0 text-xs font-medium text-slate-500 flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-orange-500" />
            {t("statsHabitRate")}
          </p>
          <p className="m-0 mt-1.5 text-2xl font-bold text-orange-600">
            {habitMetrics.avgRate}%
          </p>
          <p className="m-0 text-[11px] text-slate-400">
            {t("statsTopStreak", { days: habitMetrics.topStreak })}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-3 min-w-0">
          <h3 className="m-0 text-sm font-bold text-slate-900">
            {t("statsTasksByGroup")}
          </h3>

          {groupDistribution.length === 0 ? (
            <div className="h-60 flex items-center justify-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-lg">
              {t("noGroupsYet")}
            </div>
          ) : (
            <div className="w-full min-w-0">
              <ResponsiveContainer width="100%" height={240}>
                <BarChart
                  data={groupDistribution}
                  margin={{ top: 10, right: 10, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: "#64748b" }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: "#64748b" }}
                  />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar
                    dataKey="incomplete"
                    name={t("statusIncomplete")}
                    stackId="a"
                    fill="#2563eb"
                  />
                  <Bar
                    dataKey="completed"
                    name={t("statusCompleted")}
                    stackId="a"
                    fill="#10b981"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-3 min-w-0">
          <h3 className="m-0 text-sm font-bold text-slate-900">
            {t("statsTasksByPriority")}
          </h3>

          {priorityDistribution.length === 0 ? (
            <div className="h-60 flex items-center justify-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-lg">
              {t("noTasksYet")}
            </div>
          ) : (
            <div className="w-full min-w-0">
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie
                    data={priorityDistribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={82}
                    paddingAngle={2}
                  >
                    {priorityDistribution.map((entry) => (
                      <Cell key={entry.key} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-3 min-w-0">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h3 className="m-0 text-sm font-bold text-slate-900">
              {t("statsCompletedTrend")}
            </h3>

            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
              {["day", "week", "month"].map((gran) => (
                <button
                  key={gran}
                  type="button"
                  onClick={() => setTrendGranularity(gran)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold border-0 cursor-pointer ${
                    trendGranularity === gran
                      ? "bg-white text-blue-700 shadow-2xs"
                      : "bg-transparent text-slate-600"
                  }`}
                >
                  {granularityLabels[gran]}
                </button>
              ))}
            </div>
          </div>

          {completionTrend.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-center px-4 text-xs text-slate-400 border border-dashed border-slate-200 rounded-lg">
              {t("statsNoTrendData")}
            </div>
          ) : (
            <div className="w-full min-w-0">
              <ResponsiveContainer width="100%" height={224}>
                <BarChart
                  data={completionTrend}
                  margin={{ top: 10, right: 10, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: "#64748b" }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: "#64748b" }}
                  />
                  <Tooltip />
                  <Bar
                    dataKey="completed"
                    name={t("statusCompleted")}
                    fill="#10b981"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-3 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h3 className="m-0 text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-indigo-500" />
              {t("statsPomodoroMinutes")}
            </h3>
            <span className="text-xs font-semibold text-indigo-600">
              {t("statsMinutesTotal", {
                minutes: pomodoroMetrics.totalMinutes,
              })}
            </span>
          </div>

          {pomodoroMetrics.dailySeries.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-center px-4 text-xs text-slate-400 border border-dashed border-slate-200 rounded-lg">
              {t("statsNoPomodoroData")}
            </div>
          ) : (
            <div className="w-full min-w-0">
              <ResponsiveContainer width="100%" height={224}>
                <BarChart
                  data={pomodoroMetrics.dailySeries}
                  margin={{ top: 10, right: 10, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: "#64748b" }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: "#64748b" }}
                  />
                  <Tooltip />
                  <Bar
                    dataKey="minutes"
                    name={t("statsPomodoroMinutes")}
                    fill="#4f46e5"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="m-0 text-sm font-bold text-slate-900">
            {t("statsHabitProgress", { count: habitMetrics.items.length })}
          </h3>
          <span className="text-xs text-slate-500">
            {t("statsAvgHabitRate", { rate: habitMetrics.avgRate })}
          </span>
        </div>

        {habitMetrics.items.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-lg">
            {t("statsNoHabitsData")}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {habitMetrics.items.map((habit) => (
              <div
                key={habit.id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: habit.color }}
                    />
                    <span className="text-xs font-bold text-slate-800 truncate">
                      {habit.name}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-slate-600 shrink-0">
                    {habit.completionRate}% ·{" "}
                    {t("habitStreakBadge", {
                      current: habit.currentStreak,
                      best: habit.bestStreak,
                    })}
                  </span>
                </div>

                <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.min(100, habit.completionRate)}%`,
                      backgroundColor: habit.color,
                    }}
                  />
                </div>

                <p className="m-0 text-[11px] text-slate-500">
                  {t("statsHabitCheckins", {
                    count: habit.completionsInRange,
                    best: habit.bestStreak,
                  })}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default StatisticsPage;
