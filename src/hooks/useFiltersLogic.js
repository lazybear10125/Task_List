import { useCallback, useRef } from "react";

import { getTranslator } from "../constants/i18n";
import { getRepositories } from "../repositories/repositoryFactory";
import { normalizeText } from "../schema";
import { showErrorAlert, showInforAlert, showSuccessAlert } from "../sweetalert";
import { DEFAULT_TASK_FILTERS } from "../utils/task-selectors";
import { useMutationTracker } from "./useMutationTracker";
import {
  runOptimisticMutation,
  useLatestRef,
  useOptimisticState,
} from "./useOptimisticState";

const defaultT = getTranslator("en");

export const applyFilterOptimisticOp = (filters, op) => {
  if (!op) return filters;

  switch (op.type) {
    case "saveFilter": {
      const normalizedConditions = {
        ...DEFAULT_TASK_FILTERS,
        ...op.conditions,
        priorities: [...(op.conditions?.priorities || [])],
        groupIds: [...(op.conditions?.groupIds || [])],
        tagIds: [...(op.conditions?.tagIds || [])],
      };

      if (op.id != null) {
        return filters.map((item) =>
          String(item.id) === String(op.id)
            ? {
                ...item,
                name: op.name.trim(),
                conditions: normalizedConditions,
              }
            : item,
        );
      }

      return [
        ...filters,
        {
          id: op.tempId,
          name: op.name.trim(),
          conditions: normalizedConditions,
        },
      ];
    }

    case "deleteFilter":
      return filters.filter((item) => String(item.id) !== String(op.filterId));

    default:
      return filters;
  }
};

export const useFiltersLogic = ({
  t = defaultT,
  repository = getRepositories().filter,
  mutationTracker,
} = {}) => {
  const localTracker = useMutationTracker();
  const tracker = mutationTracker || localTracker;

  const tRef = useLatestRef(t);
  const getTranslatorFn = useCallback(() => tRef.current, [tRef]);

  const tempSeqRef = useRef(0);
  const optimisticStore = useOptimisticState([], applyFilterOptimisticOp);
  const {
    state: customFilters,
    hydrate: hydrateFilters,
    setDirectState: setCustomFilters,
  } = optimisticStore;

  const isDuplicateFilter = useCallback(
    (name, currentFilterId = null) => {
      const normalized = normalizeText(name);
      return customFilters.some(
        (filter) =>
          String(filter.id) !== String(currentFilterId) &&
          normalizeText(filter.name) === normalized,
      );
    },
    [customFilters],
  );

  const handleSaveCustomFilter = useCallback(
    async ({ id = null, name = "", conditions = DEFAULT_TASK_FILTERS } = {}) => {
      const trimmedName = name.trim();
      if (!trimmedName) {
        showInforAlert(t("valFilterRequired"), t("valFilterRequiredMsg"));
        return null;
      }

      if (trimmedName.length > 30) {
        showErrorAlert(t("valFilterInvalid"), t("valFilterMax"));
        return null;
      }

      if (isDuplicateFilter(trimmedName, id)) {
        showErrorAlert(t("valFilterDuplicate"), t("valFilterDuplicateMsg"));
        return null;
      }

      const tempId =
        id != null ? id : `__optimistic_filter_${++tempSeqRef.current}`;

      const outcome = await runOptimisticMutation({
        tracker,
        optimisticStore,
        lockKey: id != null ? `filter:update:${id}` : "filter:create",
        entityKeys: [id != null ? `filter:${id}` : "filter:create"],
        op: { type: "saveFilter", id, tempId, name: trimmedName, conditions },
        execute: () =>
          repository.saveFilter({
            id,
            name: trimmedName,
            conditions,
          }),
        isResultValid: (res) => Boolean(res?.filter),
        getConfirmedValue: (res) => res.filters,
        onSuccess: (res) => {
          showSuccessAlert(
            res.isUpdate ? t("alertFilterUpdated") : t("alertFilterSaved"),
          );
        },
        getTranslator: getTranslatorFn,
      });

      return outcome.ok ? outcome.result.filter : null;
    },
    [
      getTranslatorFn,
      isDuplicateFilter,
      optimisticStore,
      repository,
      t,
      tracker,
    ],
  );

  const handleDeleteCustomFilter = useCallback(
    async (filterId) => {
      if (filterId == null || filterId === "") return false;
      const outcome = await runOptimisticMutation({
        tracker,
        optimisticStore,
        lockKey: `filter:delete:${filterId}`,
        entityKeys: [`filter:${filterId}`],
        isDelete: true,
        op: { type: "deleteFilter", filterId },
        execute: () => repository.deleteFilter(filterId),
        onSuccess: () => {
          showSuccessAlert(t("alertFilterDeleted"));
        },
        getTranslator: getTranslatorFn,
      });
      return outcome.ok;
    },
    [getTranslatorFn, optimisticStore, repository, t, tracker],
  );

  return {
    customFilters,
    setCustomFilters,
    hydrateFilters,
    handleSaveCustomFilter,
    handleDeleteCustomFilter,
  };
};

export default useFiltersLogic;
