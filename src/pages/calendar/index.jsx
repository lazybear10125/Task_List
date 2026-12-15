import { useMemo, useState } from "react";
import {
  Calendar as CalendarIcon,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
} from "lucide-react";

import { Button } from "../../components";
import SmartTaskRow from "../../components/task/smart-task-row";
import { useTodoContext } from "../../context/TodoContext";
import {
  addDaysToKey,
  addMonthsToKey,
  diffDaysBetweenKeys,
  formatDisplayDate,
  formatFullDateLabel,
  formatMonthYearLabel,
  getMonthGridDays,
  getTodayDateKey,
  getWeekDays,
  isOverdueDate,
} from "../../utils/date-utils";
import {
  doesTaskOccurOnDate,
  flattenTasks,
  getTaskEffectiveRange,
  sortTasks,
} from "../../utils/task-selectors";

const PRIORITY_PILL_STYLES = {
  high: "bg-red-50 text-red-700 border-red-200",
  medium: "bg-amber-50 text-amber-700 border-amber-200",
  low: "bg-blue-50 text-blue-700 border-blue-200",
  none: "bg-slate-100 text-slate-700 border-slate-200",
};

const getCalendarPillClass = (task) => {
  if (task.isCompleted) {
    return "bg-emerald-50 text-emerald-700 border-emerald-200 line-through opacity-80";
  }
  if (isOverdueDate(task.dueDate, task.isCompleted)) {
    return "bg-red-100 text-red-800 border-red-300 font-semibold";
  }
  return PRIORITY_PILL_STYLES[task.priority || "none"];
};

const CalendarPage = () => {
  const {
    groups,
    tags,
    settings,
    t,
    handleOpenAddTaskModal,
    handleOpenEditTaskModal,
    handleDeleteTask,
    handleChangeStatus,
    handleToggleTaskComplete,
    handleToggleTaskPin,
    handleToggleSubtask,
    handleUpdateTaskDates,
    selectGroup,
  } = useTodoContext();

  const weekStartsOn = settings?.weekStartsOn ?? 1;
  const dateFormat = settings?.dateFormat || "MMM D, YYYY";
  const language = settings?.language || "en";

  const weekdayHeaders = useMemo(() => {
    const monFirst = [
      t("weekdayMon"),
      t("weekdayTue"),
      t("weekdayWed"),
      t("weekdayThu"),
      t("weekdayFri"),
      t("weekdaySat"),
      t("weekdaySun"),
    ];
    return weekStartsOn === 0 ? [monFirst[6], ...monFirst.slice(0, 6)] : monFirst;
  }, [weekStartsOn, t]);

  const viewModeLabels = {
    month: t("viewMonth"),
    week: t("viewWeek"),
    day: t("viewDay"),
  };

  const todayKey = getTodayDateKey();
  const [viewMode, setViewMode] = useState("month");
  const [anchorDateKey, setAnchorDateKey] = useState(todayKey);
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);
  const [showCompleted, setShowCompleted] = useState(
    settings?.showCompletedTasks ?? true,
  );
  const [dragOverDateKey, setDragOverDateKey] = useState(null);

  const allTasks = useMemo(() => flattenTasks(groups), [groups]);

  const visibleTasks = useMemo(() => {
    return showCompleted
      ? allTasks
      : allTasks.filter((task) => !task.isCompleted);
  }, [allTasks, showCompleted]);

  const unscheduledTasks = useMemo(() => {
    const list = visibleTasks.filter(
      (task) => !getTaskEffectiveRange(task).hasDates,
    );
    return sortTasks(list, "default");
  }, [visibleTasks]);

  const selectedDayTasks = useMemo(() => {
    const list = visibleTasks.filter((task) =>
      doesTaskOccurOnDate(task, selectedDateKey),
    );
    return sortTasks(list, "priority_desc");
  }, [visibleTasks, selectedDateKey]);

  const monthCells = useMemo(
    () => getMonthGridDays(anchorDateKey, weekStartsOn),
    [anchorDateKey, weekStartsOn],
  );

  const weekCells = useMemo(
    () => getWeekDays(anchorDateKey, weekStartsOn, language),
    [anchorDateKey, weekStartsOn, language],
  );

  const headerPeriodLabel = useMemo(() => {
    if (viewMode === "month") {
      return formatMonthYearLabel(anchorDateKey, language);
    }
    if (viewMode === "week") {
      const first = weekCells[0]?.dateKey;
      const last = weekCells[6]?.dateKey;
      return `${formatDisplayDate(first, dateFormat, language)} – ${formatDisplayDate(last, dateFormat, language)}`;
    }
    return formatFullDateLabel(anchorDateKey, language);
  }, [viewMode, anchorDateKey, weekCells, dateFormat, language]);

  const handleNavigatePeriod = (direction) => {
    const delta = direction === "next" ? 1 : -1;
    if (viewMode === "month") {
      const nextAnchor = addMonthsToKey(anchorDateKey, delta);
      setAnchorDateKey(nextAnchor);
      setSelectedDateKey(nextAnchor);
      return;
    }
    if (viewMode === "week") {
      const nextAnchor = addDaysToKey(anchorDateKey, delta * 7);
      setAnchorDateKey(nextAnchor);
      setSelectedDateKey(nextAnchor);
      return;
    }
    const nextDay = addDaysToKey(anchorDateKey, delta);
    setAnchorDateKey(nextDay);
    setSelectedDateKey(nextDay);
  };

  const handleGoToday = () => {
    const currentToday = getTodayDateKey();
    setAnchorDateKey(currentToday);
    setSelectedDateKey(currentToday);
  };

  const handleSelectDate = (dateKey) => {
    setSelectedDateKey(dateKey);
    if (viewMode === "day") {
      setAnchorDateKey(dateKey);
    }
  };

  const handleAddTaskOnDate = (dateKey) => {
    handleOpenAddTaskModal({
      startDate: dateKey,
      dueDate: dateKey,
    });
  };

  const handleDropTaskOnDate = (event, targetDateKey) => {
    event.preventDefault();
    setDragOverDateKey(null);
    const taskId = event.dataTransfer.getData("text/task-id");
    if (!taskId) return;

    const draggedTask = allTasks.find((item) => String(item.id) === String(taskId));
    if (!draggedTask) return;

    const { startDate, dueDate } = draggedTask;
    if (startDate && dueDate) {
      const span = Math.max(0, diffDaysBetweenKeys(startDate, dueDate));
      handleUpdateTaskDates(draggedTask.id, {
        startDate: targetDateKey,
        dueDate: addDaysToKey(targetDateKey, span),
      });
    } else if (startDate && !dueDate) {
      handleUpdateTaskDates(draggedTask.id, {
        startDate: targetDateKey,
        dueDate: "",
      });
    } else {
      handleUpdateTaskDates(draggedTask.id, {
        dueDate: targetDateKey,
      });
    }
    setSelectedDateKey(targetDateKey);
  };

  return (
    <div className="container mx-auto w-full min-w-0 p-3 sm:p-4 lg:p-6 space-y-5">
      <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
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
            {headerPeriodLabel}
          </h2>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={showCompleted}
              onChange={(e) => setShowCompleted(e.target.checked)}
              className="rounded border-slate-300 cursor-pointer"
            />
            {t("showCompleted")}
          </label>

          <div
            role="tablist"
            aria-label={t("calendar")}
            className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5"
          >
            {["month", "week", "day"].map((mode) => (
              <button
                key={mode}
                type="button"
                role="tab"
                aria-selected={viewMode === mode}
                onClick={() => {
                  setViewMode(mode);
                  setAnchorDateKey(selectedDateKey);
                }}
                className={`rounded-md px-3 py-1 text-xs font-semibold border-0 cursor-pointer transition-colors ${
                  viewMode === mode
                    ? "bg-white text-blue-700 shadow-xs"
                    : "bg-transparent text-slate-600 hover:text-slate-900"
                }`}
              >
                {viewModeLabels[mode]}
              </button>
            ))}
          </div>

          <Button
            type="button"
            variant="add"
            onClick={() => handleAddTaskOnDate(selectedDateKey)}
            className="px-3! py-1.5! text-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            {t("addTask")}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <section className="xl:col-span-8 rounded-xl border border-slate-200 bg-white overflow-hidden">
          {viewMode === "month" && (
            <div className="overflow-x-auto">
              <div className="min-w-[640px]">
                <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50">
                  {weekdayHeaders.map((day) => (
                    <div
                      key={day}
                      className="px-2 py-2 text-center text-xs font-semibold uppercase tracking-wider text-slate-500"
                    >
                      {day}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7">
                  {monthCells.map((cell) => {
                    const dayTasks = sortTasks(
                      visibleTasks.filter((task) =>
                        doesTaskOccurOnDate(task, cell.dateKey),
                      ),
                      "priority_desc",
                    );
                    const isSelected = selectedDateKey === cell.dateKey;
                    const isDragTarget = dragOverDateKey === cell.dateKey;

                    return (
                      <div
                        key={cell.dateKey}
                        onClick={() => handleSelectDate(cell.dateKey)}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setDragOverDateKey(cell.dateKey);
                        }}
                        onDragLeave={() => setDragOverDateKey(null)}
                        onDrop={(e) => handleDropTaskOnDate(e, cell.dateKey)}
                        className={`group min-h-26 border-b border-r border-slate-100 p-1.5 flex flex-col gap-1 cursor-pointer transition-colors ${
                          isDragTarget
                            ? "bg-blue-50 ring-2 ring-inset ring-blue-400"
                            : isSelected
                              ? "bg-blue-50/50"
                              : cell.inCurrentMonth
                                ? "bg-white hover:bg-slate-50/70"
                                : "bg-slate-50/60 text-slate-400"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                              cell.isToday
                                ? "bg-blue-600 text-white"
                                : isSelected
                                  ? "bg-blue-100 text-blue-700"
                                  : cell.inCurrentMonth
                                    ? "text-slate-700"
                                    : "text-slate-400"
                            }`}
                          >
                            {cell.dayNumber}
                          </span>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleAddTaskOnDate(cell.dateKey);
                            }}
                            aria-label={`Add task on ${cell.dateKey}`}
                            title={`${t("addTask")} (${cell.dateKey})`}
                            className="opacity-0 group-hover:opacity-100 focus:opacity-100 rounded p-0.5 text-slate-400 hover:bg-blue-100 hover:text-blue-700 bg-transparent border-0 cursor-pointer transition-opacity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="space-y-1 overflow-hidden">
                          {dayTasks.slice(0, 3).map((task) => (
                            <button
                              key={task.id}
                              type="button"
                              draggable
                              onDragStart={(e) => {
                                e.dataTransfer.setData(
                                  "text/task-id",
                                  String(task.id),
                                );
                              }}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenEditTaskModal(task);
                              }}
                              title={`${task.title} (${task.groupTitle})`}
                              className={`w-full text-left truncate rounded border px-1.5 py-0.5 text-[11px] cursor-pointer ${getCalendarPillClass(task)}`}
                            >
                              {task.title}
                            </button>
                          ))}
                          {dayTasks.length > 3 && (
                            <p className="m-0 px-1 text-[10px] font-semibold text-slate-500">
                              {t("moreCount", { count: dayTasks.length - 3 })}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {viewMode === "week" && (
            <div className="overflow-x-auto">
              <div className="min-w-[640px] grid grid-cols-7 divide-x divide-slate-200">
                {weekCells.map((cell) => {
                  const dayTasks = sortTasks(
                    visibleTasks.filter((task) =>
                      doesTaskOccurOnDate(task, cell.dateKey),
                    ),
                    "priority_desc",
                  );
                  const isSelected = selectedDateKey === cell.dateKey;
                  const isDragTarget = dragOverDateKey === cell.dateKey;

                  return (
                    <div
                      key={cell.dateKey}
                      onClick={() => handleSelectDate(cell.dateKey)}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragOverDateKey(cell.dateKey);
                      }}
                      onDragLeave={() => setDragOverDateKey(null)}
                      onDrop={(e) => handleDropTaskOnDate(e, cell.dateKey)}
                      className={`min-h-80 p-2.5 flex flex-col gap-2 cursor-pointer transition-colors ${
                        isDragTarget
                          ? "bg-blue-50 ring-2 ring-inset ring-blue-400"
                          : isSelected
                            ? "bg-blue-50/40"
                            : "bg-white hover:bg-slate-50/50"
                      }`}
                    >
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <div>
                          <p className="m-0 text-[11px] font-semibold uppercase text-slate-400">
                            {cell.weekdayShort}
                          </p>
                          <p
                            className={`m-0 mt-0.5 inline-flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold ${
                              cell.isToday
                                ? "bg-blue-600 text-white"
                                : isSelected
                                  ? "bg-blue-100 text-blue-700"
                                  : "text-slate-800"
                            }`}
                          >
                            {cell.dayNumber}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAddTaskOnDate(cell.dateKey);
                          }}
                          aria-label={`Add task on ${cell.dateKey}`}
                          className="rounded-md p-1 text-slate-400 hover:bg-blue-100 hover:text-blue-700 bg-transparent border-0 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="space-y-1.5 flex-1">
                        {dayTasks.length === 0 ? (
                          <p className="m-0 text-[11px] text-slate-400 pt-2">
                            {t("noTasksShort")}
                          </p>
                        ) : (
                          dayTasks.map((task) => (
                            <button
                              key={task.id}
                              type="button"
                              draggable
                              onDragStart={(e) => {
                                e.dataTransfer.setData(
                                  "text/task-id",
                                  String(task.id),
                                );
                              }}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenEditTaskModal(task);
                              }}
                              className={`w-full text-left rounded-md border p-1.5 text-xs cursor-pointer space-y-0.5 ${getCalendarPillClass(task)}`}
                            >
                              <p className="m-0 font-semibold truncate">
                                {task.title}
                              </p>
                              <p className="m-0 text-[10px] opacity-75 truncate">
                                {task.groupTitle}
                              </p>
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {viewMode === "day" && (
            <div className="p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <CalendarIcon className="w-5 h-5 text-blue-600" />
                  <div>
                    <h3 className="m-0 text-base font-bold text-slate-900">
                      {formatFullDateLabel(anchorDateKey, language)}
                    </h3>
                    <p className="m-0 text-xs text-slate-500">
                      {t("scheduledTasksCount", {
                        count: selectedDayTasks.length,
                      })}
                    </p>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="add"
                  onClick={() => handleAddTaskOnDate(anchorDateKey)}
                  className="text-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {t("addTaskForDay")}
                </Button>
              </div>

              {selectedDayTasks.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center">
                  <p className="m-0 text-sm text-slate-500">
                    {t("noTasksScheduledDay")}
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {selectedDayTasks.map((task) => (
                    <SmartTaskRow
                      key={task.id}
                      task={task}
                      allGroups={groups}
                      tags={tags}
                      onToggleComplete={handleToggleTaskComplete}
                      onTogglePin={handleToggleTaskPin}
                      onToggleSubtask={handleToggleSubtask}
                      onStatusChange={handleChangeStatus}
                      onEditTask={handleOpenEditTaskModal}
                      onDeleteTask={handleDeleteTask}
                      onSelectGroup={selectGroup}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        <aside className="xl:col-span-4 space-y-5">
          {viewMode !== "day" && (
            <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="min-w-0">
                  <p className="m-0 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {t("selectedDayLabel")}
                  </p>
                  <h3 className="m-0 mt-0.5 text-sm font-bold text-slate-900 truncate">
                    {formatFullDateLabel(selectedDateKey, language)}
                  </h3>
                </div>
                <Button
                  type="button"
                  variant="edit"
                  onClick={() => handleAddTaskOnDate(selectedDateKey)}
                  className="px-2.5! py-1.5! text-xs shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {t("add")}
                </Button>
              </div>

              {selectedDayTasks.length === 0 ? (
                <p className="m-0 py-4 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-lg">
                  {t("noTasksOnDate", {
                    date: formatDisplayDate(
                      selectedDateKey,
                      dateFormat,
                      language,
                    ),
                  })}
                </p>
              ) : (
                <div className="space-y-2.5 max-h-96 overflow-y-auto pr-0.5">
                  {selectedDayTasks.map((task) => (
                    <SmartTaskRow
                      key={task.id}
                      task={task}
                      allGroups={groups}
                      tags={tags}
                      onToggleComplete={handleToggleTaskComplete}
                      onTogglePin={handleToggleTaskPin}
                      onToggleSubtask={handleToggleSubtask}
                      onStatusChange={handleChangeStatus}
                      onEditTask={handleOpenEditTaskModal}
                      onDeleteTask={handleDeleteTask}
                      onSelectGroup={selectGroup}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-500" />
                <h3 className="m-0 text-sm font-bold text-slate-900">
                  {t("unscheduledTasksTitle", {
                    count: unscheduledTasks.length,
                  })}
                </h3>
              </div>
            </div>

            {unscheduledTasks.length === 0 ? (
              <p className="m-0 text-xs text-slate-400 text-center py-3">
                {t("allTasksScheduled")}
              </p>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto pr-0.5">
                {unscheduledTasks.map((task) => (
                  <div
                    key={task.id}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData("text/task-id", String(task.id));
                    }}
                    className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 flex items-center justify-between gap-2"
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
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateTaskDates(task.id, {
                          dueDate: selectedDateKey,
                        })
                      }
                      title={`${t("setDate")} (${formatDisplayDate(selectedDateKey, dateFormat, language)})`}
                      className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-100 border-0 cursor-pointer shrink-0"
                    >
                      <CalendarPlus className="w-3 h-3" />
                      {t("setDate")}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default CalendarPage;
