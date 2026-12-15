import { useCallback, useRef, useState } from "react";

import defaultGroups from "../../constants/default-groups";
import { getTranslator } from "../../constants/i18n";
import { getRepositories } from "../../repositories/repositoryFactory";
import { normalizeText } from "../../schema";
import {
  showConfirmAlert,
  showErrorAlert,
  showInforAlert,
  showSuccessAlert,
  showWarningAlert,
} from "../../sweetalert";
import { toLocalDateKey } from "../../utils/date-utils";
import { isTaskCompleted } from "../../utils/task-selectors";
import { useMutationTracker } from "../../hooks/useMutationTracker";
import {
  runOptimisticMutation,
  useLatestRef,
  useOptimisticState,
} from "../../hooks/useOptimisticState";

const defaultT = getTranslator("en");

const cloneGroupsSnapshot = (groups = []) =>
  groups.map((group) => ({
    ...group,
    tasks: (group.tasks || []).map((task) => ({
      ...task,
      tagIds: Array.isArray(task.tagIds) ? [...task.tagIds] : undefined,
      subtasks: Array.isArray(task.subtasks)
        ? task.subtasks.map((sub) => ({ ...sub }))
        : undefined,
    })),
  }));

export const applyTodoOptimisticOp = (groups, op) => {
  if (!op) return groups;

  switch (op.type) {
    case "addGroup": {
      const trimmedTitle = (op.title || "").trim();
      return [
        ...groups,
        {
          id: op.tempId,
          type: trimmedTitle.toLowerCase().replace(/\s+/g, "-"),
          title: trimmedTitle,
          tasks: [],
        },
      ];
    }

    case "updateGroup": {
      const trimmedTitle = (op.title || "").trim();
      return groups.map((group) => {
        if (String(group.id) !== String(op.groupId)) return group;
        return {
          ...group,
          title: trimmedTitle,
          type: trimmedTitle.toLowerCase().replace(/\s+/g, "-"),
        };
      });
    }

    case "deleteGroup":
      return groups.filter(
        (group) => String(group.id) !== String(op.groupId),
      );

    case "resetGroups":
      return cloneGroupsSnapshot(defaultGroups);

    case "addTask": {
      const requestedStatus = op.task.status ?? groups[0]?.id;
      const targetGroup = groups.find(
        (group) => String(group.id) === String(requestedStatus),
      );
      if (!targetGroup) return groups;

      const optimisticTask = {
        ...op.task,
        id: op.tempId,
        title: (op.task.title || "").trim(),
        description: (op.task.description || "").trim(),
        status: targetGroup.id,
        priority: op.task.priority || "none",
        startDate: toLocalDateKey(op.task.startDate),
        dueDate: toLocalDateKey(op.task.dueDate),
        tagIds: Array.isArray(op.task.tagIds) ? [...op.task.tagIds] : [],
        subtasks: Array.isArray(op.task.subtasks) ? [...op.task.subtasks] : [],
        pinned: Boolean(op.task.pinned),
        inInbox: Boolean(op.task.inInbox),
        isImportant: Boolean(op.task.isImportant),
        isUrgent: Boolean(op.task.isUrgent),
        completed: Boolean(op.task.completed),
      };

      return groups.map((group) =>
        String(group.id) === String(targetGroup.id)
          ? { ...group, tasks: [...(group.tasks || []), optimisticTask] }
          : group,
      );
    }

    case "updateTask": {
      const targetGroup = groups.find(
        (group) => String(group.id) === String(op.task.status),
      );
      if (!targetGroup) return groups;

      const normalizedUpdate = {
        ...op.task,
        title: (op.task.title || "").trim(),
        description: (op.task.description || "").trim(),
        status: targetGroup.id,
        priority: op.task.priority || "none",
        startDate: toLocalDateKey(op.task.startDate),
        dueDate: toLocalDateKey(op.task.dueDate),
        tagIds: Array.isArray(op.task.tagIds) ? [...op.task.tagIds] : [],
        subtasks: Array.isArray(op.task.subtasks) ? [...op.task.subtasks] : [],
        pinned: Boolean(op.task.pinned),
        inInbox: Boolean(op.task.inInbox),
        isImportant: Boolean(op.task.isImportant),
        isUrgent: Boolean(op.task.isUrgent),
        completed: Boolean(op.task.completed),
      };

      return groups.map((group) => {
        const tasks = group.tasks || [];
        const isTargetGroup = String(group.id) === String(targetGroup.id);
        const alreadyInGroup = tasks.some(
          (task) => String(task.id) === String(normalizedUpdate.id),
        );

        if (isTargetGroup && alreadyInGroup) {
          return {
            ...group,
            tasks: tasks.map((task) =>
              String(task.id) === String(normalizedUpdate.id)
                ? { ...task, ...normalizedUpdate }
                : task,
            ),
          };
        }

        const otherTasks = tasks.filter(
          (task) => String(task.id) !== String(normalizedUpdate.id),
        );

        return {
          ...group,
          tasks: isTargetGroup
            ? [...otherTasks, normalizedUpdate]
            : otherTasks,
        };
      });
    }

    case "deleteTask":
      return groups.map((group) => ({
        ...group,
        tasks: (group.tasks || []).filter(
          (task) => String(task.id) !== String(op.taskId),
        ),
      }));

    case "moveTaskToGroup": {
      const targetGroup = groups.find(
        (group) => String(group.id) === String(op.newStatus),
      );
      if (!targetGroup) return groups;

      const movedTask = groups
        .flatMap((group) => group.tasks || [])
        .find((task) => String(task.id) === String(op.taskId));

      if (!movedTask || String(movedTask.status) === String(op.newStatus)) {
        return groups;
      }

      return groups.map((group) => {
        const tasks = (group.tasks || []).filter(
          (task) => String(task.id) !== String(op.taskId),
        );
        return {
          ...group,
          tasks:
            String(group.id) === String(op.newStatus)
              ? [...tasks, { ...movedTask, status: targetGroup.id }]
              : tasks,
        };
      });
    }

    case "toggleTaskComplete":
      return groups.map((group) => ({
        ...group,
        tasks: (group.tasks || []).map((task) => {
          if (String(task.id) !== String(op.taskId)) return task;
          const currentlyCompleted = isTaskCompleted(task, group.type);
          const nextCompleted = !currentlyCompleted;
          return {
            ...task,
            completed: nextCompleted,
            completedAt: nextCompleted ? new Date().toISOString() : null,
          };
        }),
      }));

    case "toggleTaskPin":
      return groups.map((group) => ({
        ...group,
        tasks: (group.tasks || []).map((task) =>
          String(task.id) === String(op.taskId)
            ? { ...task, pinned: !task.pinned }
            : task,
        ),
      }));

    case "toggleSubtask":
      return groups.map((group) => ({
        ...group,
        tasks: (group.tasks || []).map((task) => {
          if (String(task.id) !== String(op.taskId)) return task;
          return {
            ...task,
            subtasks: (task.subtasks || []).map((subtask) =>
              String(subtask.id) === String(op.subtaskId)
                ? { ...subtask, completed: !subtask.completed }
                : subtask,
            ),
          };
        }),
      }));

    case "updateTaskDates": {
      const nextStart =
        op.startDate !== undefined ? toLocalDateKey(op.startDate) : undefined;
      const nextDue =
        op.dueDate !== undefined ? toLocalDateKey(op.dueDate) : undefined;

      return groups.map((group) => ({
        ...group,
        tasks: (group.tasks || []).map((task) => {
          if (String(task.id) !== String(op.taskId)) return task;
          const resolvedStart =
            nextStart !== undefined
              ? nextStart
              : toLocalDateKey(task.startDate);
          let resolvedDue =
            nextDue !== undefined ? nextDue : toLocalDateKey(task.dueDate);

          if (resolvedStart && resolvedDue && resolvedDue < resolvedStart) {
            resolvedDue = resolvedStart;
          }

          return {
            ...task,
            startDate: resolvedStart,
            dueDate: resolvedDue,
          };
        }),
      }));
    }

    case "updateTaskQuadrant":
      return groups.map((group) => ({
        ...group,
        tasks: (group.tasks || []).map((task) => {
          if (String(task.id) !== String(op.taskId)) return task;
          return {
            ...task,
            isImportant:
              typeof op.isImportant === "boolean"
                ? op.isImportant
                : Boolean(task.isImportant),
            isUrgent:
              typeof op.isUrgent === "boolean"
                ? op.isUrgent
                : Boolean(task.isUrgent),
          };
        }),
      }));

    case "removeTagFromTasks":
      return groups.map((group) => ({
        ...group,
        tasks: (group.tasks || []).map((task) => {
          if (!Array.isArray(task.tagIds) || task.tagIds.length === 0) {
            return task;
          }
          return {
            ...task,
            tagIds: task.tagIds.filter((id) => String(id) !== String(op.tagId)),
          };
        }),
      }));

    default:
      return groups;
  }
};

export const useTodo = ({
  defaultPriority = "none",
  confirmBeforeDelete = false,
  t = defaultT,
  repository = getRepositories().todo,
  mutationTracker,
} = {}) => {
  const localTracker = useMutationTracker();
  const tracker = mutationTracker || localTracker;

  const tRef = useLatestRef(t);
  const getTranslatorFn = useCallback(() => tRef.current, [tRef]);

  const tempSeqRef = useRef(0);

  const optimisticStore = useOptimisticState([], applyTodoOptimisticOp);
  const {
    state: groups,
    hydrate: hydrateGroups,
    setDirectState: setGroups,
    enqueueOptimisticOp,
    resolveOptimisticOp,
    rollbackOptimisticOp,
  } = optimisticStore;

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [defaultStatus, setDefaultStatus] = useState(1);
  const [taskModalDefaults, setTaskModalDefaults] = useState(null);
  const [editTask, setEditTask] = useState(null);
  const [editGroup, setEditGroup] = useState(null);

  const isDuplicateGroup = (title, currentGroupId = null) => {
    const normalizedTitle = normalizeText(title);

    return groups.some(
      (group) =>
        String(group.id) !== String(currentGroupId) &&
        normalizeText(group.title) === normalizedTitle,
    );
  };

  const isDuplicateTask = (title, currentTaskId = null) => {
    const normalizedTitle = normalizeText(title);

    return groups
      .flatMap((group) => group.tasks || [])
      .some(
        (task) =>
          String(task.id) !== String(currentTaskId) &&
          normalizeText(task.title) === normalizedTitle,
      );
  };

  const handleOpenAddTaskModal = (statusOrDefaults) => {
    setEditTask(null);

    if (
      statusOrDefaults &&
      typeof statusOrDefaults === "object" &&
      !Array.isArray(statusOrDefaults)
    ) {
      const selectedStatus = statusOrDefaults.status ?? groups[0]?.id ?? 1;
      setDefaultStatus(selectedStatus);
      setTaskModalDefaults({
        priority: defaultPriority,
        ...statusOrDefaults,
      });
    } else {
      const selectedStatus =
        typeof statusOrDefaults === "string" ||
        typeof statusOrDefaults === "number"
          ? statusOrDefaults
          : (groups[0]?.id ?? 1);
      setDefaultStatus(selectedStatus);
      setTaskModalDefaults(
        defaultPriority !== "none" ? { priority: defaultPriority } : null,
      );
    }

    setShowTaskModal(true);
  };

  const handleCloseTaskModal = () => {
    setShowTaskModal(false);
    setEditTask(null);
    setTaskModalDefaults(null);
  };

  const handleOpenAddGroupModal = () => {
    setEditGroup(null);
    setShowGroupModal(true);
  };

  const handleOpenEditGroupModal = (group) => {
    if (!group) return;
    setEditGroup(group);
    setShowGroupModal(true);
  };

  const handleCloseGroupModal = () => {
    setShowGroupModal(false);
    setEditGroup(null);
  };

  const handleOpenEditTaskModal = (task) => {
    setEditTask(task);
    setTaskModalDefaults(null);
    setDefaultStatus(task.status ?? groups[0]?.id ?? 1);
    setShowTaskModal(true);
  };

  const handleAddTask = async (newTask) => {
    if (groups.length === 0) {
      showErrorAlert(t("alertNoGroupsTitle"), t("alertNoGroupsMsg"));
      return false;
    }

    if (isDuplicateTask(newTask.title)) {
      showWarningAlert(t("alertTaskExistsTitle"), t("alertTaskExistsMsg"));
      return false;
    }

    const tempId = `__optimistic_task_${++tempSeqRef.current}`;
    const outcome = await runOptimisticMutation({
      tracker,
      optimisticStore,
      lockKey: "todo:addTask",
      entityKeys: ["task:create", `group:${newTask.status ?? groups[0]?.id}`],
      op: { type: "addTask", tempId, task: newTask },
      execute: () => repository.addTask(newTask),
      isResultValid: (res) => Boolean(res?.task),
      onInvalidResult: () => {
        showErrorAlert(t("alertInvalidGroupTitle"), t("alertInvalidGroupMsg"));
      },
      getConfirmedValue: (res) => res.groups,
      onSuccess: () => {
        showSuccessAlert(t("alertTaskCreated"));
        handleCloseTaskModal();
      },
      getTranslator: getTranslatorFn,
    });

    return outcome.ok;
  };

  const handleUpdateTask = async (updatedTask) => {
    if (isDuplicateTask(updatedTask.title, updatedTask.id)) {
      showWarningAlert(t("valTitleDuplicate"));
      return false;
    }

    const outcome = await runOptimisticMutation({
      tracker,
      optimisticStore,
      lockKey: `todo:updateTask:${updatedTask.id}`,
      entityKeys: [`task:${updatedTask.id}`],
      op: { type: "updateTask", task: updatedTask },
      execute: () => repository.updateTask(updatedTask),
      isResultValid: (res) => Boolean(res?.task),
      onInvalidResult: () => {
        showErrorAlert(t("alertInvalidGroupMsg"));
      },
      getConfirmedValue: (res) => res.groups,
      onSuccess: () => {
        showSuccessAlert(t("alertTaskUpdated"));
        handleCloseTaskModal();
      },
      getTranslator: getTranslatorFn,
    });

    return outcome.ok;
  };

  const handleChangeStatus = async (taskId, newStatus) => {
    const outcome = await runOptimisticMutation({
      tracker,
      optimisticStore,
      lockKey: `todo:moveTask:${taskId}`,
      entityKeys: [`task:${taskId}`],
      op: { type: "moveTaskToGroup", taskId, newStatus },
      execute: () => repository.moveTaskToGroup(taskId, newStatus),
      getTranslator: getTranslatorFn,
    });
    return outcome.ok;
  };

  const handleToggleTaskComplete = async (taskId) => {
    const outcome = await runOptimisticMutation({
      tracker,
      optimisticStore,
      lockKey: `todo:complete:${taskId}`,
      entityKeys: [`task:${taskId}`],
      op: { type: "toggleTaskComplete", taskId },
      execute: () => repository.toggleTaskComplete(taskId),
      getTranslator: getTranslatorFn,
    });
    return outcome.ok;
  };

  const handleToggleTaskPin = async (taskId) => {
    const outcome = await runOptimisticMutation({
      tracker,
      optimisticStore,
      lockKey: `todo:pin:${taskId}`,
      entityKeys: [`task:${taskId}`],
      op: { type: "toggleTaskPin", taskId },
      execute: () => repository.toggleTaskPin(taskId),
      getTranslator: getTranslatorFn,
    });
    return outcome.ok;
  };

  const handleToggleSubtask = async (taskId, subtaskId) => {
    const outcome = await runOptimisticMutation({
      tracker,
      optimisticStore,
      lockKey: `todo:subtask:${taskId}:${subtaskId}`,
      entityKeys: [`task:${taskId}`],
      op: { type: "toggleSubtask", taskId, subtaskId },
      execute: () => repository.toggleSubtask(taskId, subtaskId),
      getTranslator: getTranslatorFn,
    });
    return outcome.ok;
  };

  const handleUpdateTaskDates = async (taskId, dates = {}) => {
    const outcome = await runOptimisticMutation({
      tracker,
      optimisticStore,
      lockKey: `todo:dates:${taskId}`,
      entityKeys: [`task:${taskId}`],
      op: {
        type: "updateTaskDates",
        taskId,
        startDate: dates.startDate,
        dueDate: dates.dueDate,
      },
      execute: () => repository.updateTaskDates(taskId, dates),
      getTranslator: getTranslatorFn,
    });
    return outcome.ok;
  };

  const handleUpdateTaskQuadrant = async (taskId, quadrant = {}) => {
    const outcome = await runOptimisticMutation({
      tracker,
      optimisticStore,
      lockKey: `todo:quadrant:${taskId}`,
      entityKeys: [`task:${taskId}`],
      op: {
        type: "updateTaskQuadrant",
        taskId,
        isImportant: quadrant.isImportant,
        isUrgent: quadrant.isUrgent,
      },
      execute: () => repository.updateTaskQuadrant(taskId, quadrant),
      getTranslator: getTranslatorFn,
    });
    return outcome.ok;
  };

  const beginOptimisticRemoveTagFromTasks = (tagId) => {
    return enqueueOptimisticOp({ type: "removeTagFromTasks", tagId });
  };

  const cancelOptimisticRemoveTagFromTasks = (opId) => {
    if (opId == null) return;
    rollbackOptimisticOp(opId);
  };

  const handleRemoveTagFromTasks = async (tagId, existingOpId = null) => {
    const opId =
      existingOpId != null
        ? existingOpId
        : enqueueOptimisticOp({ type: "removeTagFromTasks", tagId });
    try {
      const nextGroups = await repository.removeTagFromTasks(tagId);
      resolveOptimisticOp(opId, nextGroups);
      return true;
    } catch (error) {
      rollbackOptimisticOp(opId);
      throw error;
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (tracker.isActionPending(`todo:deleteTask:${taskId}`)) {
      return false;
    }

    if (confirmBeforeDelete) {
      const result = await showConfirmAlert(
        t("confirmDeleteTaskTitle"),
        t("confirmDeleteTaskMsg"),
      );
      if (!result.isConfirmed) return false;
    }

    const outcome = await runOptimisticMutation({
      tracker,
      optimisticStore,
      lockKey: `todo:deleteTask:${taskId}`,
      entityKeys: [`task:${taskId}`],
      isDelete: true,
      op: { type: "deleteTask", taskId },
      execute: () => repository.deleteTask(taskId),
      onSuccess: () => {
        showSuccessAlert(t("alertTaskDeleted"));
      },
      getTranslator: getTranslatorFn,
    });
    return outcome.ok;
  };

  const handleDeleteGroup = async (groupId) => {
    if (groupId == null || groupId === "") return false;
    if (tracker.isActionPending(`todo:deleteGroup:${groupId}`)) {
      return false;
    }

    if (confirmBeforeDelete) {
      const result = await showConfirmAlert(
        t("confirmDeleteGroupTitle"),
        t("confirmDeleteGroupMsg"),
      );
      if (!result.isConfirmed) return false;
    }

    const outcome = await runOptimisticMutation({
      tracker,
      optimisticStore,
      lockKey: `todo:deleteGroup:${groupId}`,
      entityKeys: [`group:${groupId}`],
      isDelete: true,
      op: { type: "deleteGroup", groupId },
      execute: () => repository.deleteGroup(groupId),
      onSuccess: () => {
        showSuccessAlert(t("alertGroupDeleted"));
      },
      getTranslator: getTranslatorFn,
    });
    return outcome.ok;
  };

  const handleAddGroup = async (title = "") => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      showInforAlert(t("valGroupRequired"), t("valGroupRequiredMsg"));
      return false;
    }

    if (isDuplicateGroup(trimmedTitle)) {
      showErrorAlert(t("valGroupDuplicate"), t("valGroupDuplicateMsg"));
      return false;
    }

    const tempId = `__optimistic_group_${++tempSeqRef.current}`;
    const outcome = await runOptimisticMutation({
      tracker,
      optimisticStore,
      lockKey: "todo:addGroup",
      entityKeys: ["group:create"],
      op: { type: "addGroup", tempId, title: trimmedTitle },
      execute: () => repository.addGroup(trimmedTitle),
      getConfirmedValue: (res) => res.groups,
      onSuccess: () => {
        showSuccessAlert(t("alertGroupCreated"));
      },
      getTranslator: getTranslatorFn,
    });

    return outcome.ok;
  };

  const handleUpdateGroup = async (updatedGroup) => {
    const trimmedTitle = (updatedGroup?.title || "").trim();
    if (!trimmedTitle) {
      showInforAlert(t("valGroupRequired"), t("valGroupRequiredMsg"));
      return false;
    }

    if (isDuplicateGroup(trimmedTitle, updatedGroup.id)) {
      showErrorAlert(t("valGroupDuplicate"), t("valGroupDuplicateMsg"));
      return false;
    }

    const outcome = await runOptimisticMutation({
      tracker,
      optimisticStore,
      lockKey: `todo:updateGroup:${updatedGroup.id}`,
      entityKeys: [`group:${updatedGroup.id}`],
      op: {
        type: "updateGroup",
        groupId: updatedGroup.id,
        title: trimmedTitle,
      },
      execute: () =>
        repository.updateGroup({
          id: updatedGroup.id,
          title: trimmedTitle,
        }),
      isResultValid: (res) => Boolean(res?.group),
      getConfirmedValue: (res) => res.groups,
      onSuccess: () => {
        showSuccessAlert(t("alertGroupUpdated"));
      },
      getTranslator: getTranslatorFn,
    });

    return outcome.ok;
  };

  const handleSaveGroup = async (groupValues) => {
    if (groupValues?.id != null) {
      return handleUpdateGroup(groupValues);
    }
    return handleAddGroup(groupValues?.title || "");
  };

  const handleSaveTask = async (taskValues) => {
    if (taskValues?.id != null) {
      return handleUpdateTask(taskValues);
    }
    return handleAddTask(taskValues);
  };

  const handleResetGroups = async () => {
    const outcome = await runOptimisticMutation({
      tracker,
      optimisticStore,
      lockKey: "todo:resetGroups",
      entityKeys: ["todo:reset"],
      op: { type: "resetGroups" },
      execute: () => repository.resetGroups(),
      onSuccess: () => {
        showSuccessAlert(t("alertGroupsReset"));
      },
      getTranslator: getTranslatorFn,
    });
    return outcome.ok;
  };

  return {
    groups,
    setGroups,
    hydrateGroups,
    showTaskModal,
    showGroupModal,
    defaultStatus,
    taskModalDefaults,
    editTask,
    editGroup,
    handleAddGroup,
    handleSaveGroup,
    handleDeleteGroup,
    handleResetGroups,
    handleOpenAddGroupModal,
    handleOpenEditGroupModal,
    handleCloseGroupModal,
    handleOpenAddTaskModal,
    handleCloseTaskModal,
    handleOpenEditTaskModal,
    handleSaveTask,
    handleChangeStatus,
    handleToggleTaskComplete,
    handleToggleTaskPin,
    handleToggleSubtask,
    handleUpdateTaskDates,
    handleUpdateTaskQuadrant,
    beginOptimisticRemoveTagFromTasks,
    cancelOptimisticRemoveTagFromTasks,
    handleRemoveTagFromTasks,
    handleDeleteTask,
    mutatingIds: tracker.mutatingIds,
    isMutating: tracker.isMutating,
    isActionPending: tracker.isActionPending,
  };
};

export default useTodo;
