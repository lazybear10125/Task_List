import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CalendarPlus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
} from "lucide-react";

import { Button } from "../../components";
import { useTodoContext } from "../../context/TodoContext";
import {
  addDaysToKey,
  addMonthsToKey,
  diffDaysBetweenKeys,
  formatDisplayDate,
  formatMonthYearLabel,
  getDaysInRange,
  getMonthDays,
  getStartOfWeekKey,
  getTodayDateKey,
  isOverdueDate,
  parseDateKey,
  toLocalDateKey,
} from "../../utils/date-utils";
import {
  filterTasks,
  flattenTasks,
  getTaskEffectiveRange,
  sortTasks,
} from "../../utils/task-selectors";

const getTimelineBarStyle = (task, missingStart, missingDue) => {
  const dashedSide = missingStart
    ? "border-l-2 border-l-dashed"
    : missingDue
      ? "border-r-2 border-r-dashed"
      : "";

  if (task.isCompleted) {
    return `bg-emerald-100 text-emerald-800 border border-emerald-300 ${dashedSide}`;
  }
  if (isOverdueDate(task.dueDate, task.isCompleted)) {
    return `bg-red-100 text-red-800 border border-red-300 ${dashedSide}`;
  }
  if (task.priority === "high") {
    return `bg-rose-100 text-rose-800 border border-rose-300 ${dashedSide}`;
  }
  if (task.priority === "medium") {
    return `bg-amber-100 text-amber-800 border border-amber-300 ${dashedSide}`;
  }
  return `bg-blue-100 text-blue-800 border border-blue-300 ${dashedSide}`;
};

const TimelinePage = () => {
  const {
    groups,
    tags,
    settings,
    t,
    handleOpenAddTaskModal,
    handleOpenEditTaskModal,
    handleUpdateTaskDates,
  } = useTodoContext();

  const weekStartsOn = settings?.weekStartsOn ?? 1;
  const dateFormat = settings?.dateFormat || "MMM D, YYYY";
  const language = settings?.language || "en";

  const scaleLabels = {
    day: t("viewDay"),
    week: t("viewWeek"),
    month: t("viewMonth"),
  };

  const todayKey = getTodayDateKey();
  const [scale, setScale] = useState("week");
  const [anchorDateKey, setAnchorDateKey] = useState(todayKey);
  const [groupFilter, setGroupFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [tagFilter, setTagFilter] = useState("all");
  const [showCompleted, setShowCompleted] = useState(
    settings?.showCompletedTasks ?? true,
  );

  const days = useMemo(() => {
    if (scale === "day") {
      return getDaysInRange(anchorDateKey, 7, language);
    }
    if (scale === "week") {
      const weekStart = getStartOfWeekKey(anchorDateKey, weekStartsOn);
      return getDaysInRange(weekStart, 14, language);
    }
    return getMonthDays(anchorDateKey, language);
  }, [scale, anchorDateKey, weekStartsOn, language]);

  const windowStartKey = days[0]?.dateKey || todayKey;
  const windowEndKey = days[days.length - 1]?.dateKey || todayKey;

  const periodLabel = useMemo(() => {
    if (scale === "month") {
      return formatMonthYearLabel(anchorDateKey, language);
    }
    return `${formatDisplayDate(windowStartKey, dateFormat, language)} – ${formatDisplayDate(windowEndKey, dateFormat, language)}`;
  }, [scale, anchorDateKey, windowStartKey, windowEndKey, dateFormat, language]);

  const allTasks = useMemo(() => flattenTasks(groups), [groups]);

  const filteredTasks = useMemo(() => {
    const filtered = filterTasks(
      allTasks,
      {
        groupIds: groupFilter === "all" ? [] : [groupFilter],
        priorities: priorityFilter === "all" ? [] : [priorityFilter],
        tagIds: tagFilter === "all" ? [] : [tagFilter],
        completion: showCompleted ? "all" : "active",
      },
      tags,
    );
    return sortTasks(filtered, "due_date_asc");
  }, [allTasks, groupFilter, priorityFilter, tagFilter, showCompleted, tags]);

  const { scheduledTasks, unscheduledTasks, overdueCount, completedCount } =
    useMemo(() => {
      const scheduled = [];
      const unscheduled = [];
      let overdue = 0;
      let completed = 0;

      for (const task of filteredTasks) {
        if (task.isCompleted) completed += 1;
        if (isOverdueDate(task.dueDate, task.isCompleted)) overdue += 1;

        const range = getTaskEffectiveRange(task);
        if (range.hasDates) {
          scheduled.push({ task, range });
        } else {
          unscheduled.push(task);
        }
      }

      return {
        scheduledTasks: scheduled,
        unscheduledTasks: unscheduled,
        overdueCount: overdue,
        completedCount: completed,
      };
    }, [filteredTasks]);

  const handleNavigatePeriod = (direction) => {
    const delta = direction === "next" ? 1 : -1;
    if (scale === "day") {
      setAnchorDateKey(addDaysToKey(anchorDateKey, delta * 7));
      return;
    }
    if (scale === "week") {
      setAnchorDateKey(addDaysToKey(anchorDateKey, delta * 14));
      return;
    }
    setAnchorDateKey(addMonthsToKey(anchorDateKey, delta));
  };

  const handleGoToday = () => {
    setAnchorDateKey(getTodayDateKey());
  };

  const colMinWidthPx = scale === "day" ? 96 : scale === "week" ? 68 : 42;
  const gridMinWidthPx = days.length * colMinWidthPx;

  return (
    <div className="container mx-auto w-full min-w-0 p-3 sm:p-4 lg:p-6 space-y-5">
      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              <button
                type="button"
                onClick={() => handleNavigatePeriod("prev")}
                aria-label={t("previousPeriod")}
                className="rounded-md p-1.5 text-slate-600 hover:bg-white hover:text-slate-900 bg-transparent border-0 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleGoToday}
                className="rounded-md px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-white bg-transparent border-0 cursor-pointer"
              >
                {t("today")}
              </button>
              <button
                type="button"
                onClick={() => handleNavigatePeriod("next")}
                aria-label={t("nextPeriod")}
                className="rounded-md p-1.5 text-slate-600 hover:bg-white hover:text-slate-900 bg-transparent border-0 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <h2 className="m-0 text-base sm:text-lg font-bold text-slate-900">
              {periodLabel}
            </h2>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <div
              role="tablist"
              aria-label={t("timeline")}
              className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5"
            >
              {["day", "week", "month"].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  role="tab"
                  aria-selected={scale === mode}
                  onClick={() => setScale(mode)}
                  className={`rounded-md px-3 py-1 text-xs font-semibold border-0 cursor-pointer transition-colors ${
                    scale === mode
                      ? "bg-white text-blue-700 shadow-xs"
                      : "bg-transparent text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {scaleLabels[mode]}
                </button>
              ))}
            </div>

            <Button
              type="button"
              variant="add"
              onClick={() =>
                handleOpenAddTaskModal({
                  startDate: todayKey,
                  dueDate: todayKey,
                })
              }
              className="px-3! py-1.5! text-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              {t("addScheduledTask")}
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label={t("allGroupsFilter")}
              value={groupFilter}
              onChange={(e) => setGroupFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 outline-none cursor-pointer"
            >
              <option value="all">{t("allGroupsFilter")}</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title}
                </option>
              ))}
            </select>

            <select
              aria-label={t("allPriorities")}
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 outline-none cursor-pointer"
            >
              <option value="all">{t("allPriorities")}</option>
              <option value="high">{t("priorityHigh")}</option>
              <option value="medium">{t("priorityMedium")}</option>
              <option value="low">{t("priorityLow")}</option>
              <option value="none">{t("priorityNone")}</option>
            </select>

            <select
              aria-label={t("allTags")}
              value={tagFilter}
              onChange={(e) => setTagFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 outline-none cursor-pointer"
            >
              <option value="all">{t("allTags")}</option>
              {tags.map((tagItem) => (
                <option key={tagItem.id} value={tagItem.id}>
                  #{tagItem.name}
                </option>
              ))}
            </select>

            <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 cursor-pointer ml-1">
              <input
                type="checkbox"
                checked={showCompleted}
                onChange={(e) => setShowCompleted(e.target.checked)}
                className="rounded border-slate-300 cursor-pointer"
              />
              {t("showCompleted")}
            </label>
          </div>

          <div className="flex items-center gap-3 text-xs font-medium text-slate-500">
            <span>
              {t("scheduledCountLabel", { count: scheduledTasks.length })}
            </span>
            <span className="text-red-600">
              {t("overdueCountLabel", { count: overdueCount })}
            </span>
            <span className="text-emerald-600">
              {t("completedCountLabel", { count: completedCount })}
            </span>
            <span>
              {t("noDateCountLabel", { count: unscheduledTasks.length })}
            </span>
          </div>
        </div>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {scheduledTasks.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <p className="m-0 text-sm font-medium text-slate-600">
              {t("noScheduledTimeline")}
            </p>
            <p className="m-0 text-xs text-slate-400">
              {t("noScheduledTimelineHint")}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <div style={{ minWidth: `${240 + gridMinWidthPx}px` }}>
              <div className="flex border-b border-slate-200 bg-slate-50">
                <div className="w-60 shrink-0 px-3 py-2.5 border-r border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                  {t("taskColHeader")}
                </div>
                <div
                  className="flex-1 grid"
                  style={{
                    gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))`,
                  }}
                >
                  {days.map((day) => {
                    const parsed = parseDateKey(day.dateKey);
                    const weekday =
                      day.weekdayShort ||
                      parsed.toLocaleDateString(
                        language === "vi" ? "vi-VN" : "en-US",
                        { weekday: "short" },
                      );
                    return (
                      <div
                        key={day.dateKey}
                        className={`px-1 py-2 text-center border-r border-slate-100 last:border-r-0 ${
                          day.isToday ? "bg-blue-50" : ""
                        }`}
                      >
                        <p className="m-0 text-[10px] font-medium uppercase text-slate-400">
                          {weekday}
                        </p>
                        <p
                          className={`m-0 text-xs font-bold ${
                            day.isToday ? "text-blue-700" : "text-slate-700"
                          }`}
                        >
                          {day.dayNumber}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                {scheduledTasks.map(({ task, range }) => {
                  const overdue = isOverdueDate(task.dueDate, task.isCompleted);
                  const inWindow =
                    range.rangeEnd >= windowStartKey &&
                    range.rangeStart <= windowEndKey;

                  const clampedStart =
                    range.rangeStart < windowStartKey
                      ? windowStartKey
                      : range.rangeStart;
                  const clampedEnd =
                    range.rangeEnd > windowEndKey
                      ? windowEndKey
                      : range.rangeEnd;

                  const startCol = inWindow
                    ? diffDaysBetweenKeys(windowStartKey, clampedStart) + 1
                    : 1;
                  const spanCols = inWindow
                    ? Math.max(
                        1,
                        diffDaysBetweenKeys(clampedStart, clampedEnd) + 1,
                      )
                    : 1;

                  const missingHint = range.missingStart
                    ? t("dueOnlyHint")
                    : range.missingDue
                      ? t("startOnlyHint")
                      : "";

                  return (
                    <div
                      key={task.id}
                      className="flex items-center hover:bg-slate-50/70 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => handleOpenEditTaskModal(task)}
                        className="w-60 shrink-0 px-3 py-2.5 border-r border-slate-200 text-left bg-transparent border-0 cursor-pointer flex items-center gap-2 min-w-0"
                      >
                        {task.isCompleted ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : overdue ? (
                          <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
                        ) : (
                          <Clock className="w-4 h-4 text-blue-500 shrink-0" />
                        )}
                        <div className="min-w-0 flex-1">
                          <p
                            className={`m-0 truncate text-xs font-semibold ${
                              task.isCompleted
                                ? "line-through text-slate-400"
                                : "text-slate-800"
                            }`}
                          >
                            {task.title}
                          </p>
                          <p className="m-0 truncate text-[10px] text-slate-400">
                            {task.groupTitle}
                            {missingHint ? ` · ${missingHint}` : ""}
                          </p>
                        </div>
                      </button>

                      <div
                        className="flex-1 grid items-center py-2 relative"
                        style={{
                          gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))`,
                        }}
                      >
                        {inWindow ? (
                          <button
                            type="button"
                            onClick={() => handleOpenEditTaskModal(task)}
                            style={{
                              gridColumn: `${startCol} / span ${spanCols}`,
                            }}
                            title={`${task.title} (${formatDisplayDate(range.rangeStart, dateFormat, language)} → ${formatDisplayDate(range.rangeEnd, dateFormat, language)})`}
                            className={`mx-0.5 rounded-md px-2 py-1 text-left text-[11px] font-semibold truncate cursor-pointer flex items-center justify-between gap-1 ${getTimelineBarStyle(task, range.missingStart, range.missingDue)}`}
                          >
                            <span className="truncate">
                              {range.rangeStart < windowStartKey ? "← " : ""}
                              {task.title}
                              {range.rangeEnd > windowEndKey ? " →" : ""}
                            </span>
                            {overdue && (
                              <span className="shrink-0 rounded bg-red-200/70 px-1 text-[9px] font-bold uppercase text-red-900">
                                {t("overdueTag")}
                              </span>
                            )}
                          </button>
                        ) : (
                          <div
                            style={{ gridColumn: `1 / -1` }}
                            className="px-3 flex items-center justify-between text-[11px] text-slate-400"
                          >
                            <span>
                              {range.rangeEnd < windowStartKey
                                ? t("earlierDate", {
                                    date: formatDisplayDate(
                                      range.rangeEnd,
                                      dateFormat,
                                      language,
                                    ),
                                  })
                                : t("laterDate", {
                                    date: formatDisplayDate(
                                      range.rangeStart,
                                      dateFormat,
                                      language,
                                    ),
                                  })}
                              {overdue ? ` · ${t("overdueTag")}` : ""}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setAnchorDateKey(
                                  toLocalDateKey(range.rangeStart),
                                )
                              }
                              className="text-blue-600 hover:underline bg-transparent border-0 p-0 text-[11px] font-semibold cursor-pointer"
                            >
                              {t("jumpToDate")}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-500" />
            <h3 className="m-0 text-sm font-bold text-slate-900">
              {t("unscheduledTasksTitle", { count: unscheduledTasks.length })}
            </h3>
          </div>
          <span className="text-xs text-slate-400">{t("unscheduledHint")}</span>
        </div>

        {unscheduledTasks.length === 0 ? (
          <p className="m-0 text-xs text-slate-400 py-3 text-center border border-dashed border-slate-200 rounded-lg">
            {t("everyTaskScheduled")}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {unscheduledTasks.map((task) => (
              <div
                key={task.id}
                className="rounded-lg border border-slate-200 bg-slate-50 p-3 flex items-center justify-between gap-2"
              >
                <button
                  type="button"
                  onClick={() => handleOpenEditTaskModal(task)}
                  className="min-w-0 flex-1 text-left bg-transparent border-0 p-0 cursor-pointer"
                >
                  <p
                    className={`m-0 truncate text-xs font-semibold ${
                      task.isCompleted
                        ? "line-through text-slate-400"
                        : "text-slate-800"
                    }`}
                  >
                    {task.title}
                  </p>
                  <p className="m-0 text-[11px] text-slate-500 truncate">
                    {task.groupTitle}
                    {task.isCompleted ? ` · ${t("completed")}` : ""}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleUpdateTaskDates(task.id, {
                      startDate: todayKey,
                      dueDate: todayKey,
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-100 border-0 cursor-pointer shrink-0"
                >
                  <CalendarPlus className="w-3 h-3" />
                  {t("scheduleToday")}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default TimelinePage;
