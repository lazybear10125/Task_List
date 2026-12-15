import { useCallback, useRef } from "react";

import { getTranslator } from "../constants/i18n";
import { getRepositories } from "../repositories/repositoryFactory";
import { normalizeText, TAG_COLORS } from "../schema";
import { showErrorAlert, showInforAlert, showSuccessAlert } from "../sweetalert";
import { useMutationTracker } from "./useMutationTracker";
import {
  runOptimisticMutation,
  useLatestRef,
  useOptimisticState,
} from "./useOptimisticState";

const defaultT = getTranslator("en");

export const applyTagOptimisticOp = (tags, op) => {
  if (!op) return tags;

  switch (op.type) {
    case "addTag":
      return [
        ...tags,
        {
          id: op.tempId,
          name: op.name.trim(),
          color: /^#[0-9a-fA-F]{6}$/.test(op.color) ? op.color : TAG_COLORS[0],
        },
      ];

    case "updateTag": {
      const validColor = /^#[0-9a-fA-F]{6}$/.test(op.color)
        ? op.color
        : TAG_COLORS[0];
      return tags.map((item) =>
        String(item.id) === String(op.id)
          ? { ...item, name: op.name.trim(), color: validColor }
          : item,
      );
    }

    case "deleteTag":
      return tags.filter((item) => String(item.id) !== String(op.tagId));

    default:
      return tags;
  }
};

export const useTagsLogic = ({
  onTagDeleted,
  onTagDeleteOptimistic,
  onTagDeleteRollback,
  t = defaultT,
  repository = getRepositories().tag,
  mutationTracker,
} = {}) => {
  const localTracker = useMutationTracker();
  const tracker = mutationTracker || localTracker;

  const tRef = useLatestRef(t);
  const getTranslatorFn = useCallback(() => tRef.current, [tRef]);

  const tempSeqRef = useRef(0);
  const optimisticStore = useOptimisticState([], applyTagOptimisticOp);
  const {
    state: tags,
    hydrate: hydrateTags,
    setDirectState: setTags,
  } = optimisticStore;

  const isDuplicateTag = useCallback(
    (name, currentTagId = null) => {
      const normalized = normalizeText(name);
      return tags.some(
        (tag) =>
          String(tag.id) !== String(currentTagId) &&
          normalizeText(tag.name) === normalized,
      );
    },
    [tags],
  );

  const handleAddTag = useCallback(
    async (
      { name = "", color = TAG_COLORS[0] } = {},
      { silent = false } = {},
    ) => {
      const trimmedName = name.trim();
      if (!trimmedName) {
        if (!silent) {
          showInforAlert(t("valTagRequired"), t("valTagRequiredMsg"));
        }
        return null;
      }

      if (trimmedName.length > 20) {
        if (!silent) {
          showErrorAlert(t("valTagInvalid"), t("valTagMax"));
        }
        return null;
      }

      if (isDuplicateTag(trimmedName)) {
        if (!silent) {
          showErrorAlert(t("valTagDuplicate"), t("valTagDuplicateMsg"));
        }
        return null;
      }

      const tempId = `__optimistic_tag_${++tempSeqRef.current}`;
      const outcome = await runOptimisticMutation({
        tracker,
        optimisticStore,
        lockKey: "tag:add",
        entityKeys: ["tag:create"],
        op: { type: "addTag", tempId, name: trimmedName, color },
        execute: () =>
          repository.addTag({
            name: trimmedName,
            color,
          }),
        getConfirmedValue: (res) => res.tags,
        onSuccess: () => {
          if (!silent) {
            showSuccessAlert(t("alertTagCreated"));
          }
        },
        getTranslator: getTranslatorFn,
      });

      return outcome.ok ? outcome.result.tag : null;
    },
    [getTranslatorFn, isDuplicateTag, optimisticStore, repository, t, tracker],
  );

  const handleUpdateTag = useCallback(
    async ({ id, name = "", color = TAG_COLORS[0] } = {}) => {
      if (id == null) return false;
      const trimmedName = name.trim();

      if (!trimmedName) {
        showInforAlert(t("valTagRequired"), t("valTagRequiredMsg"));
        return false;
      }

      if (trimmedName.length > 20) {
        showErrorAlert(t("valTagInvalid"), t("valTagMax"));
        return false;
      }

      if (isDuplicateTag(trimmedName, id)) {
        showErrorAlert(t("valTagDuplicate"), t("valTagDuplicateMsg"));
        return false;
      }

      const outcome = await runOptimisticMutation({
        tracker,
        optimisticStore,
        lockKey: `tag:update:${id}`,
        entityKeys: [`tag:${id}`],
        op: { type: "updateTag", id, name: trimmedName, color },
        execute: () =>
          repository.updateTag({
            id,
            name: trimmedName,
            color,
          }),
        isResultValid: (res) => Boolean(res?.tag),
        getConfirmedValue: (res) => res.tags,
        onSuccess: () => {
          showSuccessAlert(t("alertTagUpdated"));
        },
        getTranslator: getTranslatorFn,
      });

      return outcome.ok;
    },
    [getTranslatorFn, isDuplicateTag, optimisticStore, repository, t, tracker],
  );

  const handleDeleteTag = useCallback(
    async (tagId) => {
      if (tagId == null || tagId === "") return false;

      let taskOpId = null;
      if (onTagDeleteOptimistic) {
        taskOpId = onTagDeleteOptimistic(tagId);
      }

      const outcome = await runOptimisticMutation({
        tracker,
        optimisticStore,
        lockKey: `tag:delete:${tagId}`,
        entityKeys: [`tag:${tagId}`],
        isDelete: true,
        op: { type: "deleteTag", tagId },
        execute: () => repository.deleteTag(tagId),
        onSuccess: async () => {
          if (onTagDeleted) {
            await onTagDeleted(tagId, taskOpId);
          }
          showSuccessAlert(t("alertTagDeleted"));
        },
        onError: () => {
          if (taskOpId != null) {
            onTagDeleteRollback?.(taskOpId);
          }
        },
        getTranslator: getTranslatorFn,
      });

      if (outcome.skipped && taskOpId != null) {
        onTagDeleteRollback?.(taskOpId);
      }

      return outcome.ok;
    },
    [
      getTranslatorFn,
      onTagDeleteOptimistic,
      onTagDeleteRollback,
      onTagDeleted,
      optimisticStore,
      repository,
      t,
      tracker,
    ],
  );

  return {
    tags,
    setTags,
    hydrateTags,
    handleAddTag,
    handleUpdateTag,
    handleDeleteTag,
  };
};

export default useTagsLogic;
