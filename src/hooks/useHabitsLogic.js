import { useCallback, useRef } from "react";

import { getTranslator } from "../constants/i18n";
import { getRepositories } from "../repositories/repositoryFactory";
import { normalizeText, TAG_COLORS } from "../schema";
import { showErrorAlert, showInforAlert, showSuccessAlert } from "../sweetalert";
import { getTodayDateKey, toLocalDateKey } from "../utils/date-utils";
import { useMutationTracker } from "./useMutationTracker";
import {
  runOptimisticMutation,
  useLatestRef,
  useOptimisticState,
} from "./useOptimisticState";

const defaultT = getTranslator("en");

export const applyHabitOptimisticOp = (habits, op) => {
  if (!op) return habits;

  switch (op.type) {
    case "addHabit": {
      const validColor = /^#[0-9a-fA-F]{6}$/.test(op.color)
        ? op.color
        : TAG_COLORS[0];
      return [
        ...habits,
        {
          id: op.tempId,
          name: op.name.trim(),
          description: (op.description || "").trim().slice(0, 120),
          goal: (op.goal || "").trim().slice(0, 40),
          frequency: op.frequency === "custom" ? "custom" : "daily",
          daysOfWeek:
            op.frequency === "custom"
              ? [...(op.daysOfWeek || [])]
              : [1, 2, 3, 4, 5, 6, 0],
          color: validColor,
          createdAt: getTodayDateKey(),
          completedDates: [],
        },
      ];
    }

    case "updateHabit": {
      const validColor = /^#[0-9a-fA-F]{6}$/.test(op.color)
        ? op.color
        : TAG_COLORS[0];
      return habits.map((item) =>
        String(item.id) === String(op.id)
          ? {
              ...item,
              name: op.name.trim(),
              description: (op.description || "").trim().slice(0, 120),
              goal: (op.goal || "").trim().slice(0, 40),
              frequency: op.frequency === "custom" ? "custom" : "daily",
              daysOfWeek:
                op.frequency === "custom"
                  ? [...(op.daysOfWeek || [])]
                  : [1, 2, 3, 4, 5, 6, 0],
              color: validColor,
            }
          : item,
      );
    }

    case "deleteHabit":
      return habits.filter((item) => String(item.id) !== String(op.habitId));

    case "toggleHabitDate":
      return habits.map((item) => {
        if (String(item.id) !== String(op.habitId)) return item;
        const currentDates = Array.isArray(item.completedDates)
          ? item.completedDates
          : [];
        const exists = currentDates.includes(op.dateKey);
        return {
          ...item,
          completedDates: exists
            ? currentDates.filter((d) => d !== op.dateKey)
            : [...currentDates, op.dateKey],
        };
      });

    default:
      return habits;
  }
};

export const useHabitsLogic = ({
  t = defaultT,
  repository = getRepositories().habit,
  mutationTracker,
} = {}) => {
  const localTracker = useMutationTracker();
  const tracker = mutationTracker || localTracker;

  const tRef = useLatestRef(t);
  const getTranslatorFn = useCallback(() => tRef.current, [tRef]);

  const tempSeqRef = useRef(0);
  const optimisticStore = useOptimisticState([], applyHabitOptimisticOp);
  const {
    state: habits,
    hydrate: hydrateHabits,
    setDirectState: setHabits,
  } = optimisticStore;

  const isDuplicateHabit = useCallback(
    (name, currentHabitId = null) => {
      const normalized = normalizeText(name);
      return habits.some(
        (habit) =>
          String(habit.id) !== String(currentHabitId) &&
          normalizeText(habit.name) === normalized,
      );
    },
    [habits],
  );

  const handleAddHabit = useCallback(
    async ({
      name = "",
      description = "",
      goal = "",
      frequency = "daily",
      daysOfWeek = [1, 2, 3, 4, 5, 6, 0],
      color = TAG_COLORS[0],
    } = {}) => {
      const trimmedName = name.trim();
      if (!trimmedName) {
        showInforAlert(t("valHabitRequired"), t("valHabitRequiredMsg"));
        return null;
      }

      if (trimmedName.length > 40) {
        showErrorAlert(t("valHabitInvalid"), t("valHabitMax"));
        return null;
      }

      if (isDuplicateHabit(trimmedName)) {
        showErrorAlert(t("valHabitDuplicate"), t("valHabitDuplicateMsg"));
        return null;
      }

      if (frequency === "custom" && (!daysOfWeek || daysOfWeek.length === 0)) {
        showInforAlert(t("valHabitDaysRequired"), t("valHabitDaysRequiredMsg"));
        return null;
      }

      const tempId = `__optimistic_habit_${++tempSeqRef.current}`;
      const outcome = await runOptimisticMutation({
        tracker,
        optimisticStore,
        lockKey: "habit:add",
        entityKeys: ["habit:create"],
        op: {
          type: "addHabit",
          tempId,
          name: trimmedName,
          description,
          goal,
          frequency,
          daysOfWeek,
          color,
        },
        execute: () =>
          repository.addHabit({
            name: trimmedName,
            description,
            goal,
            frequency,
            daysOfWeek,
            color,
          }),
        getConfirmedValue: (res) => res.habits,
        onSuccess: () => {
          showSuccessAlert(t("alertHabitCreated"));
        },
        getTranslator: getTranslatorFn,
      });

      return outcome.ok ? outcome.result.habit : null;
    },
    [getTranslatorFn, isDuplicateHabit, optimisticStore, repository, t, tracker],
  );

  const handleUpdateHabit = useCallback(
    async ({
      id,
      name = "",
      description = "",
      goal = "",
      frequency = "daily",
      daysOfWeek = [1, 2, 3, 4, 5, 6, 0],
      color = TAG_COLORS[0],
    } = {}) => {
      if (id == null) return false;
      const trimmedName = name.trim();

      if (!trimmedName) {
        showInforAlert(t("valHabitRequired"), t("valHabitRequiredMsg"));
        return false;
      }

      if (trimmedName.length > 40) {
        showErrorAlert(t("valHabitInvalid"), t("valHabitMax"));
        return false;
      }

      if (isDuplicateHabit(trimmedName, id)) {
        showErrorAlert(t("valHabitDuplicate"), t("valHabitDuplicateMsg"));
        return false;
      }

      if (frequency === "custom" && (!daysOfWeek || daysOfWeek.length === 0)) {
        showInforAlert(t("valHabitDaysRequired"), t("valHabitDaysRequiredMsg"));
        return false;
      }

      const outcome = await runOptimisticMutation({
        tracker,
        optimisticStore,
        lockKey: `habit:update:${id}`,
        entityKeys: [`habit:${id}`],
        op: {
          type: "updateHabit",
          id,
          name: trimmedName,
          description,
          goal,
          frequency,
          daysOfWeek,
          color,
        },
        execute: () =>
          repository.updateHabit({
            id,
            name: trimmedName,
            description,
            goal,
            frequency,
            daysOfWeek,
            color,
          }),
        isResultValid: (res) => Boolean(res?.habit),
        getConfirmedValue: (res) => res.habits,
        onSuccess: () => {
          showSuccessAlert(t("alertHabitUpdated"));
        },
        getTranslator: getTranslatorFn,
      });

      return outcome.ok;
    },
    [getTranslatorFn, isDuplicateHabit, optimisticStore, repository, t, tracker],
  );

  const handleDeleteHabit = useCallback(
    async (habitId) => {
      if (habitId == null || habitId === "") return false;
      const outcome = await runOptimisticMutation({
        tracker,
        optimisticStore,
        lockKey: `habit:delete:${habitId}`,
        entityKeys: [`habit:${habitId}`],
        isDelete: true,
        op: { type: "deleteHabit", habitId },
        execute: () => repository.deleteHabit(habitId),
        onSuccess: () => {
          showSuccessAlert(t("alertHabitDeleted"));
        },
        getTranslator: getTranslatorFn,
      });
      return outcome.ok;
    },
    [getTranslatorFn, optimisticStore, repository, t, tracker],
  );

  const handleToggleHabitDate = useCallback(
    async (habitId, dateValue) => {
      const dateKey = toLocalDateKey(dateValue);
      const todayKey = getTodayDateKey();
      if (!dateKey || dateKey > todayKey) return false;

      const outcome = await runOptimisticMutation({
        tracker,
        optimisticStore,
        lockKey: `habit:toggleDate:${habitId}:${dateKey}`,
        entityKeys: [`habit:${habitId}`],
        op: { type: "toggleHabitDate", habitId, dateKey },
        execute: () => repository.toggleHabitDate(habitId, dateKey),
        getTranslator: getTranslatorFn,
      });
      return outcome.ok;
    },
    [getTranslatorFn, optimisticStore, repository, tracker],
  );

  return {
    habits,
    setHabits,
    hydrateHabits,
    handleAddHabit,
    handleUpdateHabit,
    handleDeleteHabit,
    handleToggleHabitDate,
  };
};

export default useHabitsLogic;
