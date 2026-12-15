import { useMemo, useState } from "react";
import {
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Flame,
  Plus,
  Save,
  Target,
  Trash2,
} from "lucide-react";

import { Button } from "../../components";
import { useTodoContext } from "../../context/TodoContext";
import { TAG_COLORS } from "../../schema";
import {
  addMonthsToKey,
  formatMonthYearLabel,
  getMonthDays,
  getTodayDateKey,
  getWeekDays,
} from "../../utils/date-utils";
import {
  calculateHabitStats,
  getHabitDayStatus,
} from "../../utils/habit-utils";

const DAY_STATUS_STYLES = {
  completed: "text-white font-bold shadow-2xs",
  missed: "bg-red-50 text-red-700 border border-red-200",
  pending: "bg-amber-50 text-amber-800 border border-dashed border-amber-400",
  future: "bg-slate-50 text-slate-300 border border-slate-100 cursor-not-allowed",
  rest: "bg-slate-50 text-slate-400 border border-slate-100",
};

const HabitsPage = () => {
  const { habitsState, settings, t, isMutating, isActionPending } =
    useTodoContext();
  const {
    habits,
    handleAddHabit,
    handleUpdateHabit,
    handleDeleteHabit,
    handleToggleHabitDate,
  } = habitsState;

  const weekStartsOn = settings?.weekStartsOn ?? 1;
  const language = settings?.language || "en";
  const todayKey = getTodayDateKey();
  const currentWeekDays = useMemo(
    () => getWeekDays(todayKey, weekStartsOn, language),
    [todayKey, weekStartsOn, language],
  );

  const weekdayOptions = useMemo(
    () => [
      { value: 1, label: t("weekdayMon") },
      { value: 2, label: t("weekdayTue") },
      { value: 3, label: t("weekdayWed") },
      { value: 4, label: t("weekdayThu") },
      { value: 5, label: t("weekdayFri") },
      { value: 6, label: t("weekdaySat") },
      { value: 0, label: t("weekdaySun") },
    ],
    [t],
  );

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [goal, setGoal] = useState("");
  const [frequency, setFrequency] = useState("daily");
  const [daysOfWeek, setDaysOfWeek] = useState([1, 2, 3, 4, 5]);
  const [color, setColor] = useState(TAG_COLORS[0]);
  const [editingHabitId, setEditingHabitId] = useState(null);
  const [selectedHabitId, setSelectedHabitId] = useState(null);
  const [calendarMonthKey, setCalendarMonthKey] = useState(todayKey);

  const selectedHabit = useMemo(() => {
    if (habits.length === 0) return null;
    return (
      habits.find((h) => String(h.id) === String(selectedHabitId)) || habits[0]
    );
  }, [habits, selectedHabitId]);

  const calendarDays = useMemo(
    () => getMonthDays(calendarMonthKey, language),
    [calendarMonthKey, language],
  );

  const resetForm = () => {
    setEditingHabitId(null);
    setName("");
    setDescription("");
    setGoal("");
    setFrequency("daily");
    setDaysOfWeek([1, 2, 3, 4, 5]);
    setColor(TAG_COLORS[0]);
  };

  const handleToggleWeekday = (dayNum) => {
    setDaysOfWeek((prev) =>
      prev.includes(dayNum)
        ? prev.filter((d) => d !== dayNum)
        : [...prev, dayNum],
    );
  };

  const handleSubmitForm = async (event) => {
    event.preventDefault();
    const payload = {
      id: editingHabitId,
      name,
      description,
      goal,
      frequency,
      daysOfWeek,
      color,
    };

    if (editingHabitId != null) {
      const ok = await handleUpdateHabit(payload);
      if (ok) resetForm();
      return;
    }

    const created = await handleAddHabit(payload);
    if (created) {
      setSelectedHabitId(created.id);
      resetForm();
    }
  };

  const handleStartEdit = (habit) => {
    setEditingHabitId(habit.id);
    setName(habit.name);
    setDescription(habit.description || "");
    setGoal(habit.goal || "");
    setFrequency(habit.frequency || "daily");
    setDaysOfWeek(
      Array.isArray(habit.daysOfWeek) ? habit.daysOfWeek : [1, 2, 3, 4, 5],
    );
    setColor(habit.color || TAG_COLORS[0]);
  };

  const handleRemoveHabit = async (habitId) => {
    const deleted = await handleDeleteHabit(habitId);
    if (!deleted) return;
    if (String(editingHabitId) === String(habitId)) {
      resetForm();
    }
    if (String(selectedHabitId) === String(habitId)) {
      setSelectedHabitId(null);
    }
  };

  const isSubmittingHabit =
    editingHabitId != null
      ? isActionPending?.(`habit:update:${editingHabitId}`)
      : isActionPending?.("habit:add");

  return (
    <div className="container mx-auto w-full min-w-0 p-3 sm:p-4 lg:p-6 space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-4 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Flame className="w-4 h-4 text-orange-500" />
            <h2 className="m-0 text-base font-bold text-slate-900">
              {editingHabitId != null
                ? t("habitEditTitle")
                : t("habitCreateTitle")}
            </h2>
          </div>

          <form onSubmit={handleSubmitForm} className="space-y-3">
            <div>
              <label
                htmlFor="habit-name-input"
                className="block text-xs font-semibold text-slate-600 mb-1"
              >
                {t("habitNameLabel")} <span className="text-red-500">*</span>
              </label>
              <input
                id="habit-name-input"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("habitNamePlaceholder")}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label
                htmlFor="habit-goal-input"
                className="block text-xs font-semibold text-slate-600 mb-1"
              >
                {t("habitGoalLabel")}
              </label>
              <input
                id="habit-goal-input"
                type="text"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder={t("habitGoalPlaceholder")}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label
                htmlFor="habit-desc-input"
                className="block text-xs font-semibold text-slate-600 mb-1"
              >
                {t("descriptionLabel")}
              </label>
              <textarea
                id="habit-desc-input"
                rows="2"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t("habitDescPlaceholder")}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-600 resize-y"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-600">
                {t("habitFrequencyLabel")}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFrequency("daily")}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    frequency === "daily"
                      ? "border-blue-600 bg-blue-50 text-blue-700"
                      : "border-slate-200 bg-slate-50 text-slate-600"
                  }`}
                >
                  {t("habitDaily")}
                </button>
                <button
                  type="button"
                  onClick={() => setFrequency("custom")}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    frequency === "custom"
                      ? "border-blue-600 bg-blue-50 text-blue-700"
                      : "border-slate-200 bg-slate-50 text-slate-600"
                  }`}
                >
                  {t("habitSpecificDays")}
                </button>
              </div>

              {frequency === "custom" && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {weekdayOptions.map((day) => {
                    const selected = daysOfWeek.includes(day.value);
                    return (
                      <button
                        key={day.value}
                        type="button"
                        onClick={() => handleToggleWeekday(day.value)}
                        className={`rounded-md px-2 py-1 text-[11px] font-semibold border cursor-pointer ${
                          selected
                            ? "border-slate-900 bg-slate-900 text-white"
                            : "border-slate-200 bg-slate-50 text-slate-600"
                        }`}
                      >
                        {day.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-slate-600">
                {t("habitAccentColor")}
              </span>
              <div className="flex items-center gap-2 flex-wrap">
                {TAG_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    aria-label={t("selectColorAria", { color: c })}
                    style={{ backgroundColor: c }}
                    className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                      color === c
                        ? "border-slate-900 scale-110"
                        : "border-white shadow-xs"
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <Button
                type="submit"
                variant="save"
                disabled={isSubmittingHabit}
                className="flex-1"
              >
                {editingHabitId != null ? (
                  <>
                    <Save className="w-4 h-4" />
                    {t("habitSaveBtn")}
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    {t("habitAddBtn")}
                  </>
                )}
              </Button>
              {editingHabitId != null && (
                <Button type="button" variant="cancel" onClick={resetForm}>
                  {t("cancel")}
                </Button>
              )}
            </div>
          </form>
        </section>

        <section className="lg:col-span-8 space-y-5 min-w-0">
          {habits.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-2">
              <p className="m-0 text-sm font-semibold text-slate-700">
                {t("habitEmptyTitle")}
              </p>
              <p className="m-0 text-xs text-slate-500">
                {t("habitEmptyDesc")}
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                <h3 className="m-0 text-sm font-bold uppercase tracking-wider text-slate-500">
                  {t("habitListHeading", { count: habits.length })}
                </h3>

                {habits.map((habit) => {
                  const stats = calculateHabitStats(habit, todayKey);
                  const todayStatus = getHabitDayStatus(
                    habit,
                    todayKey,
                    todayKey,
                  );
                  const isTodayDone = todayStatus === "completed";
                  const isSelected =
                    selectedHabit &&
                    String(selectedHabit.id) === String(habit.id);

                  const isHabitBusy = isMutating?.(`habit:${habit.id}`) ?? false;
                  const isTodayToggling =
                    isActionPending?.(
                      `habit:toggleDate:${habit.id}:${todayKey}`,
                    ) ?? false;
                  const isDeletingHabit =
                    isActionPending?.(`habit:delete:${habit.id}`) ?? false;

                  return (
                    <div
                      key={habit.id}
                      data-mutating={isHabitBusy ? "true" : undefined}
                      aria-busy={isHabitBusy || undefined}
                      onClick={() => setSelectedHabitId(habit.id)}
                      className={`rounded-xl border bg-white p-4 space-y-3 cursor-pointer transition-colors ${
                        isSelected
                          ? "border-blue-500 ring-1 ring-blue-100"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5 min-w-0 flex-1">
                          <span
                            className="mt-1 w-3 h-3 rounded-full shrink-0"
                            style={{ backgroundColor: habit.color }}
                          />
                          <div className="min-w-0">
                            <h4 className="m-0 text-sm font-bold text-slate-900 truncate">
                              {habit.name}
                            </h4>
                            {habit.goal && (
                              <p className="m-0 mt-0.5 text-xs font-medium text-slate-600 flex items-center gap-1">
                                <Target className="w-3 h-3 text-slate-400" />
                                {habit.goal}
                              </p>
                            )}
                            {habit.description && (
                              <p className="m-0 mt-0.5 text-xs text-slate-500">
                                {habit.description}
                              </p>
                            )}
                          </div>
                        </div>

                        <div
                          className="flex items-center gap-1.5 shrink-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            disabled={isDeletingHabit || isTodayToggling}
                            onClick={() =>
                              handleToggleHabitDate(habit.id, todayKey)
                            }
                            style={
                              isTodayDone
                                ? { backgroundColor: habit.color }
                                : undefined
                            }
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold border cursor-pointer transition-colors disabled:opacity-50 ${
                              isTodayDone
                                ? "border-transparent text-white"
                                : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" />
                            {isTodayDone
                              ? t("habitCompletedToday")
                              : t("habitMarkToday")}
                          </button>

                          <button
                            type="button"
                            disabled={isDeletingHabit}
                            onClick={() => handleStartEdit(habit)}
                            aria-label={`${t("edit")} ${habit.name}`}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 bg-transparent border-0 cursor-pointer disabled:opacity-50"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            disabled={isDeletingHabit}
                            onClick={() => handleRemoveHabit(habit.id)}
                            aria-label={`${t("delete")} ${habit.name}`}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 bg-transparent border-0 cursor-pointer disabled:opacity-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1 rounded-md bg-orange-50 px-2 py-0.5 font-semibold text-orange-700">
                          <Flame className="w-3.5 h-3.5" />
                          {t("habitStreakBadge", {
                            current: stats.currentStreak,
                            best: stats.bestStreak,
                          })}
                        </span>
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium">
                          {t("habitTotalDays", { count: stats.totalCompleted })}
                        </span>
                        <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                          {t("habitRateBadge", { rate: stats.completionRate })}
                        </span>
                      </div>

                      <div
                        className="grid grid-cols-7 gap-1.5 pt-2 border-t border-slate-100"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {currentWeekDays.map((day) => {
                          const status = getHabitDayStatus(
                            habit,
                            day.dateKey,
                            todayKey,
                          );
                          const isFuture =
                            status === "future" || day.dateKey > todayKey;

                          return (
                            <button
                              key={day.dateKey}
                              type="button"
                              disabled={isFuture}
                              onClick={() =>
                                handleToggleHabitDate(habit.id, day.dateKey)
                              }
                              aria-label={`${habit.name} ${day.dateKey} ${status}`}
                              style={
                                status === "completed"
                                  ? { backgroundColor: habit.color }
                                  : undefined
                              }
                              className={`rounded-lg py-1.5 px-1 text-center text-[11px] flex flex-col items-center gap-0.5 transition-colors ${
                                status === "completed"
                                  ? "border-0 text-white font-bold cursor-pointer"
                                  : isFuture
                                    ? `${DAY_STATUS_STYLES.future}`
                                    : `${DAY_STATUS_STYLES[status]} cursor-pointer hover:opacity-85`
                              }`}
                            >
                              <span className="text-[10px] opacity-80">
                                {day.weekdayShort}
                              </span>
                              <span>{day.dayNumber}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {selectedHabit && (
                <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-blue-600" />
                      <h3 className="m-0 text-sm font-bold text-slate-900">
                        {t("habitHistoryTitle", { name: selectedHabit.name })}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setCalendarMonthKey(
                            addMonthsToKey(calendarMonthKey, -1),
                          )
                        }
                        aria-label={t("previousPeriod")}
                        className="rounded-md p-1.5 border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 cursor-pointer"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-bold text-slate-800 min-w-28 text-center">
                        {formatMonthYearLabel(calendarMonthKey, language)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setCalendarMonthKey(
                            addMonthsToKey(calendarMonthKey, 1),
                          )
                        }
                        aria-label={t("nextPeriod")}
                        className="rounded-md p-1.5 border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 cursor-pointer"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-7 gap-2">
                    {calendarDays.map((day) => {
                      const status = getHabitDayStatus(
                        selectedHabit,
                        day.dateKey,
                        todayKey,
                      );
                      const isFuture = day.dateKey > todayKey;

                      return (
                        <button
                          key={day.dateKey}
                          type="button"
                          disabled={isFuture}
                          onClick={() =>
                            handleToggleHabitDate(selectedHabit.id, day.dateKey)
                          }
                          title={`${day.dateKey}: ${status}`}
                          style={
                            status === "completed"
                              ? { backgroundColor: selectedHabit.color }
                              : undefined
                          }
                          className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
                            status === "completed"
                              ? "border-0 text-white cursor-pointer"
                              : isFuture
                                ? DAY_STATUS_STYLES.future
                                : `${DAY_STATUS_STYLES[status]} cursor-pointer hover:opacity-85`
                          }`}
                        >
                          {day.dayNumber}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-slate-100 text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="w-3 h-3 rounded"
                        style={{ backgroundColor: selectedHabit.color }}
                      />
                      {t("habitLegendCompleted")}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded bg-amber-50 border border-dashed border-amber-400" />
                      {t("habitLegendPending")}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded bg-red-50 border border-red-200" />
                      {t("habitLegendMissed")}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded bg-slate-50 border border-slate-200" />
                      {t("habitLegendUpcoming")}
                    </span>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
};

export default HabitsPage;
