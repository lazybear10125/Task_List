import defaultGroups from "../../constants/default-groups";
import { TAG_COLORS } from "../../schema";
import { getTodayDateKey, toLocalDateKey } from "../../utils/date-utils";
import { DEFAULT_TASK_FILTERS, isTaskCompleted } from "../../utils/task-selectors";
import { RepositoryError } from "../../utils/error-mapper";
import {
  createSessionId,
  createSubtaskId,
  createUniqueNumericId,
} from "../idGenerator";

const waitMs = (ms) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

const toRepositoryError = (rawError) => {
  if (rawError instanceof Error) return rawError;
  if (rawError && typeof rawError === "object") {
    return new RepositoryError({
      status: rawError.status ?? null,
      code: rawError.code,
      message: rawError.message || "",
      isNetworkError: Boolean(rawError.isNetworkError),
    });
  }
  return new RepositoryError({ message: String(rawError || "") });
};

const wrapDomain = (domain, domainObj, getSimulator) => {
  const wrapped = {};
  for (const [method, fn] of Object.entries(domainObj)) {
    if (method === "getInitialSnapshot" || typeof fn !== "function") {
      wrapped[method] = fn;
      continue;
    }
    wrapped[method] = async (...args) => {
      const simulator = getSimulator();
      if (simulator) {
        const directive = await simulator({ domain, method, args });
        if (directive?.delayMs > 0) {
          await waitMs(directive.delayMs);
        }
        if (directive?.error) {
          throw toRepositoryError(directive.error);
        }
      }
      return fn(...args);
    };
  }
  return wrapped;
};

export const DEFAULT_POMODORO_DURATIONS = {
  focus: 25,
  shortBreak: 5,
  longBreak: 15,
};

export const DEFAULT_SETTINGS = {
  appName: "Task_Todo",
  language: "en",
  dateFormat: "MMM D, YYYY",
  weekStartsOn: 1,
  confirmBeforeDelete: false,
  themeMode: "light",
  accentColor: "#2563eb",
  defaultPriority: "none",
  showCompletedTasks: true,
  shortcutsEnabled: true,
};

const createSerialQueue = () => {
  let tail = Promise.resolve();
  return (fn) => {
    const next = tail.then(fn);
    tail = next.catch(() => {});
    return next;
  };
};

const cloneGroups = (groups = []) =>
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

const createInitialGroups = () => cloneGroups(defaultGroups);

const normalizeTaskRecord = (rawTask = {}, targetGroup) => {
  const completed =
    typeof rawTask.completed === "boolean"
      ? rawTask.completed
      : isTaskCompleted(rawTask, targetGroup?.type);

  const subtasks = Array.isArray(rawTask.subtasks)
    ? rawTask.subtasks
        .filter((sub) => sub && String(sub.title || "").trim() !== "")
        .map((sub, index) => ({
          id: sub.id ?? createSubtaskId(index),
          title: String(sub.title).trim(),
          completed: Boolean(sub.completed),
        }))
    : [];

  return {
    ...rawTask,
    title: (rawTask.title || "").trim(),
    description: (rawTask.description || "").trim(),
    status: targetGroup.id,
    priority: rawTask.priority || "none",
    startDate: toLocalDateKey(rawTask.startDate),
    dueDate: toLocalDateKey(rawTask.dueDate),
    tagIds: Array.isArray(rawTask.tagIds) ? [...rawTask.tagIds] : [],
    subtasks,
    pinned: Boolean(rawTask.pinned),
    inInbox: Boolean(rawTask.inInbox),
    isImportant: Boolean(rawTask.isImportant),
    isUrgent: Boolean(rawTask.isUrgent),
    completed,
    completedAt: completed
      ? rawTask.completedAt || new Date().toISOString()
      : null,
  };
};

export const createMemoryRepository = (options = {}) => {
  const getSimulator = () => {
    if (typeof options?.simulator === "function") {
      return options.simulator;
    }
    if (
      typeof globalThis !== "undefined" &&
      typeof globalThis.__MEMORY_REPO_SIMULATOR__ === "function"
    ) {
      return globalThis.__MEMORY_REPO_SIMULATOR__;
    }
    return null;
  };

  // Internal in-memory state (resets on page reload)
  let groupsStore = createInitialGroups();
  let tagsStore = [];
  let filtersStore = [];
  let habitsStore = [];
  let pomodoroStore = {
    durations: { ...DEFAULT_POMODORO_DURATIONS },
    longBreakInterval: 4,
    autoSwitch: false,
    soundEnabled: true,
    sessions: [],
  };
  let settingsStore = { ...DEFAULT_SETTINGS };

  const todoQueue = createSerialQueue();
  const tagQueue = createSerialQueue();
  const filterQueue = createSerialQueue();
  const habitQueue = createSerialQueue();
  const pomodoroQueue = createSerialQueue();
  const settingsQueue = createSerialQueue();

  const todo = {
    getInitialSnapshot: () => cloneGroups(groupsStore),

    getGroups: () => todoQueue(() => cloneGroups(groupsStore)),

    resetGroups: () =>
      todoQueue(() => {
        groupsStore = createInitialGroups();
        return cloneGroups(groupsStore);
      }),

    addGroup: (title = "") =>
      todoQueue(() => {
        const trimmedTitle = title.trim();
        const newGroup = {
          id: createUniqueNumericId(groupsStore.map((group) => group.id)),
          type: trimmedTitle.toLowerCase().replace(/\s+/g, "-"),
          title: trimmedTitle,
          tasks: [],
        };
        groupsStore = [...groupsStore, newGroup];
        return {
          groups: cloneGroups(groupsStore),
          group: { ...newGroup, tasks: [] },
        };
      }),

    updateGroup: (updatedGroup) =>
      todoQueue(() => {
        const trimmedTitle = (updatedGroup?.title || "").trim();
        let savedGroup = null;
        groupsStore = groupsStore.map((group) => {
          if (String(group.id) !== String(updatedGroup.id)) return group;
          savedGroup = {
            ...group,
            title: trimmedTitle,
            type: trimmedTitle.toLowerCase().replace(/\s+/g, "-"),
          };
          return savedGroup;
        });
        return {
          groups: cloneGroups(groupsStore),
          group: savedGroup ? { ...savedGroup } : null,
        };
      }),

    deleteGroup: (groupId) =>
      todoQueue(() => {
        groupsStore = groupsStore.filter(
          (group) => String(group.id) !== String(groupId),
        );
        return cloneGroups(groupsStore);
      }),

    addTask: (newTask) =>
      todoQueue(() => {
        const requestedStatus = newTask.status ?? groupsStore[0]?.id;
        const targetGroup = groupsStore.find(
          (group) => String(group.id) === String(requestedStatus),
        );
        if (!targetGroup) {
          return { groups: cloneGroups(groupsStore), task: null };
        }

        const existingTaskIds = groupsStore.flatMap((group) =>
          (group.tasks || []).map((task) => task.id),
        );

        const normalized = normalizeTaskRecord(newTask, targetGroup);
        const newTaskItem = {
          ...normalized,
          id: newTask.id ?? createUniqueNumericId(existingTaskIds),
        };

        groupsStore = groupsStore.map((group) => {
          if (String(group.id) !== String(targetGroup.id)) return group;
          return {
            ...group,
            tasks: [...(group.tasks || []), newTaskItem],
          };
        });

        return {
          groups: cloneGroups(groupsStore),
          task: { ...newTaskItem },
        };
      }),

    updateTask: (updatedTask) =>
      todoQueue(() => {
        const targetGroup = groupsStore.find(
          (group) => String(group.id) === String(updatedTask.status),
        );
        if (!targetGroup) {
          return { groups: cloneGroups(groupsStore), task: null };
        }

        const taskToUpdate = normalizeTaskRecord(updatedTask, targetGroup);

        groupsStore = groupsStore.map((group) => {
          const tasks = group.tasks || [];
          const isTargetGroup = String(group.id) === String(targetGroup.id);
          const alreadyInGroup = tasks.some(
            (task) => String(task.id) === String(taskToUpdate.id),
          );

          if (isTargetGroup && alreadyInGroup) {
            return {
              ...group,
              tasks: tasks.map((task) =>
                String(task.id) === String(taskToUpdate.id)
                  ? taskToUpdate
                  : task,
              ),
            };
          }

          const otherTasks = tasks.filter(
            (task) => String(task.id) !== String(taskToUpdate.id),
          );

          return {
            ...group,
            tasks: isTargetGroup ? [...otherTasks, taskToUpdate] : otherTasks,
          };
        });

        return {
          groups: cloneGroups(groupsStore),
          task: { ...taskToUpdate },
        };
      }),

    deleteTask: (taskId) =>
      todoQueue(() => {
        groupsStore = groupsStore.map((group) => ({
          ...group,
          tasks: (group.tasks || []).filter(
            (task) => String(task.id) !== String(taskId),
          ),
        }));
        return cloneGroups(groupsStore);
      }),

    moveTaskToGroup: (taskId, newStatus) =>
      todoQueue(() => {
        const targetGroup = groupsStore.find(
          (group) => String(group.id) === String(newStatus),
        );
        if (!targetGroup) return cloneGroups(groupsStore);

        const movedTask = groupsStore
          .flatMap((group) => group.tasks || [])
          .find((task) => String(task.id) === String(taskId));

        if (!movedTask || String(movedTask.status) === String(newStatus)) {
          return cloneGroups(groupsStore);
        }

        groupsStore = groupsStore.map((group) => {
          const tasks = (group.tasks || []).filter(
            (task) => String(task.id) !== String(taskId),
          );
          return {
            ...group,
            tasks:
              String(group.id) === String(newStatus)
                ? [...tasks, { ...movedTask, status: targetGroup.id }]
                : tasks,
          };
        });

        return cloneGroups(groupsStore);
      }),

    toggleTaskComplete: (taskId) =>
      todoQueue(() => {
        groupsStore = groupsStore.map((group) => ({
          ...group,
          tasks: (group.tasks || []).map((task) => {
            if (String(task.id) !== String(taskId)) return task;
            const currentlyCompleted = isTaskCompleted(task, group.type);
            const nextCompleted = !currentlyCompleted;
            return {
              ...task,
              completed: nextCompleted,
              completedAt: nextCompleted ? new Date().toISOString() : null,
            };
          }),
        }));
        return cloneGroups(groupsStore);
      }),

    toggleTaskPin: (taskId) =>
      todoQueue(() => {
        groupsStore = groupsStore.map((group) => ({
          ...group,
          tasks: (group.tasks || []).map((task) =>
            String(task.id) === String(taskId)
              ? { ...task, pinned: !task.pinned }
              : task,
          ),
        }));
        return cloneGroups(groupsStore);
      }),

    toggleSubtask: (taskId, subtaskId) =>
      todoQueue(() => {
        groupsStore = groupsStore.map((group) => ({
          ...group,
          tasks: (group.tasks || []).map((task) => {
            if (String(task.id) !== String(taskId)) return task;
            return {
              ...task,
              subtasks: (task.subtasks || []).map((subtask) =>
                String(subtask.id) === String(subtaskId)
                  ? { ...subtask, completed: !subtask.completed }
                  : subtask,
              ),
            };
          }),
        }));
        return cloneGroups(groupsStore);
      }),

    updateTaskDates: (taskId, { startDate, dueDate } = {}) =>
      todoQueue(() => {
        const nextStart =
          startDate !== undefined ? toLocalDateKey(startDate) : undefined;
        const nextDue =
          dueDate !== undefined ? toLocalDateKey(dueDate) : undefined;

        groupsStore = groupsStore.map((group) => ({
          ...group,
          tasks: (group.tasks || []).map((task) => {
            if (String(task.id) !== String(taskId)) return task;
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
        return cloneGroups(groupsStore);
      }),

    updateTaskQuadrant: (taskId, { isImportant, isUrgent } = {}) =>
      todoQueue(() => {
        groupsStore = groupsStore.map((group) => ({
          ...group,
          tasks: (group.tasks || []).map((task) => {
            if (String(task.id) !== String(taskId)) return task;
            return {
              ...task,
              isImportant:
                typeof isImportant === "boolean"
                  ? isImportant
                  : Boolean(task.isImportant),
              isUrgent:
                typeof isUrgent === "boolean"
                  ? isUrgent
                  : Boolean(task.isUrgent),
            };
          }),
        }));
        return cloneGroups(groupsStore);
      }),

    removeTagFromTasks: (tagId) =>
      todoQueue(() => {
        groupsStore = groupsStore.map((group) => ({
          ...group,
          tasks: (group.tasks || []).map((task) => {
            if (!Array.isArray(task.tagIds) || task.tagIds.length === 0) {
              return task;
            }
            return {
              ...task,
              tagIds: task.tagIds.filter((id) => String(id) !== String(tagId)),
            };
          }),
        }));
        return cloneGroups(groupsStore);
      }),
  };

  const tag = {
    getInitialSnapshot: () => tagsStore.map((item) => ({ ...item })),

    getTags: () => tagQueue(() => tagsStore.map((item) => ({ ...item }))),

    addTag: ({ name = "", color = TAG_COLORS[0] } = {}) =>
      tagQueue(() => {
        const newTag = {
          id: createUniqueNumericId(tagsStore.map((item) => item.id)),
          name: name.trim(),
          color: /^#[0-9a-fA-F]{6}$/.test(color) ? color : TAG_COLORS[0],
        };
        tagsStore = [...tagsStore, newTag];
        return {
          tags: tagsStore.map((item) => ({ ...item })),
          tag: { ...newTag },
        };
      }),

    updateTag: ({ id, name = "", color = TAG_COLORS[0] } = {}) =>
      tagQueue(() => {
        const trimmedName = name.trim();
        const validColor = /^#[0-9a-fA-F]{6}$/.test(color)
          ? color
          : TAG_COLORS[0];
        let updatedTag = null;
        tagsStore = tagsStore.map((item) => {
          if (String(item.id) !== String(id)) return item;
          updatedTag = { ...item, name: trimmedName, color: validColor };
          return updatedTag;
        });
        return {
          tags: tagsStore.map((item) => ({ ...item })),
          tag: updatedTag ? { ...updatedTag } : null,
        };
      }),

    deleteTag: (tagId) =>
      tagQueue(() => {
        tagsStore = tagsStore.filter(
          (item) => String(item.id) !== String(tagId),
        );
        return tagsStore.map((item) => ({ ...item }));
      }),
  };

  const cloneFilter = (item) => ({
    ...item,
    conditions: {
      ...DEFAULT_TASK_FILTERS,
      ...item.conditions,
      priorities: [...(item.conditions?.priorities || [])],
      groupIds: [...(item.conditions?.groupIds || [])],
      tagIds: [...(item.conditions?.tagIds || [])],
    },
  });

  const filter = {
    getInitialSnapshot: () => filtersStore.map(cloneFilter),

    getFilters: () => filterQueue(() => filtersStore.map(cloneFilter)),

    saveFilter: ({ id = null, name = "", conditions = DEFAULT_TASK_FILTERS }) =>
      filterQueue(() => {
        const trimmedName = name.trim();
        const normalizedConditions = {
          ...DEFAULT_TASK_FILTERS,
          ...conditions,
          priorities: [...(conditions.priorities || [])],
          groupIds: [...(conditions.groupIds || [])],
          tagIds: [...(conditions.tagIds || [])],
        };

        if (id != null) {
          let updatedItem = null;
          filtersStore = filtersStore.map((item) => {
            if (String(item.id) !== String(id)) return item;
            updatedItem = {
              ...item,
              name: trimmedName,
              conditions: normalizedConditions,
            };
            return updatedItem;
          });
          return {
            filters: filtersStore.map(cloneFilter),
            filter: updatedItem ? cloneFilter(updatedItem) : null,
            isUpdate: true,
          };
        }

        const newFilter = {
          id: createUniqueNumericId(filtersStore.map((item) => item.id)),
          name: trimmedName,
          conditions: normalizedConditions,
        };
        filtersStore = [...filtersStore, newFilter];
        return {
          filters: filtersStore.map(cloneFilter),
          filter: cloneFilter(newFilter),
          isUpdate: false,
        };
      }),

    deleteFilter: (filterId) =>
      filterQueue(() => {
        filtersStore = filtersStore.filter(
          (item) => String(item.id) !== String(filterId),
        );
        return filtersStore.map(cloneFilter);
      }),
  };

  const cloneHabit = (habit) => ({
    ...habit,
    daysOfWeek: Array.isArray(habit.daysOfWeek) ? [...habit.daysOfWeek] : [],
    completedDates: Array.isArray(habit.completedDates)
      ? [...habit.completedDates]
      : [],
  });

  const habit = {
    getInitialSnapshot: () => habitsStore.map(cloneHabit),

    getHabits: () => habitQueue(() => habitsStore.map(cloneHabit)),

    addHabit: ({
      name = "",
      description = "",
      goal = "",
      frequency = "daily",
      daysOfWeek = [1, 2, 3, 4, 5, 6, 0],
      color = TAG_COLORS[0],
    } = {}) =>
      habitQueue(() => {
        const newHabit = {
          id: createUniqueNumericId(habitsStore.map((item) => item.id)),
          name: name.trim(),
          description: description.trim().slice(0, 120),
          goal: goal.trim().slice(0, 40),
          frequency: frequency === "custom" ? "custom" : "daily",
          daysOfWeek:
            frequency === "custom" ? [...daysOfWeek] : [1, 2, 3, 4, 5, 6, 0],
          color: /^#[0-9a-fA-F]{6}$/.test(color) ? color : TAG_COLORS[0],
          createdAt: getTodayDateKey(),
          completedDates: [],
        };
        habitsStore = [...habitsStore, newHabit];
        return {
          habits: habitsStore.map(cloneHabit),
          habit: cloneHabit(newHabit),
        };
      }),

    updateHabit: ({
      id,
      name = "",
      description = "",
      goal = "",
      frequency = "daily",
      daysOfWeek = [1, 2, 3, 4, 5, 6, 0],
      color = TAG_COLORS[0],
    } = {}) =>
      habitQueue(() => {
        const validColor = /^#[0-9a-fA-F]{6}$/.test(color)
          ? color
          : TAG_COLORS[0];
        let updatedHabit = null;
        habitsStore = habitsStore.map((item) => {
          if (String(item.id) !== String(id)) return item;
          updatedHabit = {
            ...item,
            name: name.trim(),
            description: description.trim().slice(0, 120),
            goal: goal.trim().slice(0, 40),
            frequency: frequency === "custom" ? "custom" : "daily",
            daysOfWeek:
              frequency === "custom" ? [...daysOfWeek] : [1, 2, 3, 4, 5, 6, 0],
            color: validColor,
          };
          return updatedHabit;
        });
        return {
          habits: habitsStore.map(cloneHabit),
          habit: updatedHabit ? cloneHabit(updatedHabit) : null,
        };
      }),

    deleteHabit: (habitId) =>
      habitQueue(() => {
        habitsStore = habitsStore.filter(
          (item) => String(item.id) !== String(habitId),
        );
        return habitsStore.map(cloneHabit);
      }),

    toggleHabitDate: (habitId, dateValue) =>
      habitQueue(() => {
        const dateKey = toLocalDateKey(dateValue);
        const todayKey = getTodayDateKey();
        if (!dateKey || dateKey > todayKey) {
          return habitsStore.map(cloneHabit);
        }

        habitsStore = habitsStore.map((item) => {
          if (String(item.id) !== String(habitId)) return item;
          const currentDates = Array.isArray(item.completedDates)
            ? item.completedDates
            : [];
          const exists = currentDates.includes(dateKey);
          return {
            ...item,
            completedDates: exists
              ? currentDates.filter((d) => d !== dateKey)
              : [...currentDates, dateKey],
          };
        });
        return habitsStore.map(cloneHabit);
      }),
  };

  const clonePomodoroState = () => ({
    durations: { ...pomodoroStore.durations },
    longBreakInterval: pomodoroStore.longBreakInterval,
    autoSwitch: pomodoroStore.autoSwitch,
    soundEnabled: pomodoroStore.soundEnabled,
    sessions: pomodoroStore.sessions.map((s) => ({ ...s })),
  });

  const pomodoro = {
    getInitialSnapshot: () => clonePomodoroState(),

    getState: () => pomodoroQueue(() => clonePomodoroState()),

    updateDurations: (nextDurations) =>
      pomodoroQueue(() => {
        const sanitized = {
          focus: Math.min(180, Math.max(1, Number(nextDurations.focus) || 25)),
          shortBreak: Math.min(
            60,
            Math.max(1, Number(nextDurations.shortBreak) || 5),
          ),
          longBreak: Math.min(
            60,
            Math.max(1, Number(nextDurations.longBreak) || 15),
          ),
        };
        pomodoroStore = {
          ...pomodoroStore,
          durations: sanitized,
        };
        return { ...pomodoroStore.durations };
      }),

    updateLongBreakInterval: (value) =>
      pomodoroQueue(() => {
        const parsed = Math.min(8, Math.max(2, Number(value) || 4));
        pomodoroStore = {
          ...pomodoroStore,
          longBreakInterval: parsed,
        };
        return pomodoroStore.longBreakInterval;
      }),

    setAutoSwitch: (value) =>
      pomodoroQueue(() => {
        pomodoroStore = {
          ...pomodoroStore,
          autoSwitch: Boolean(value),
        };
        return pomodoroStore.autoSwitch;
      }),

    setSoundEnabled: (value) =>
      pomodoroQueue(() => {
        pomodoroStore = {
          ...pomodoroStore,
          soundEnabled: Boolean(value),
        };
        return pomodoroStore.soundEnabled;
      }),

    addSession: (sessionInput) =>
      pomodoroQueue(() => {
        const record = {
          id: sessionInput.id ?? createSessionId(),
          mode: sessionInput.mode,
          durationMinutes: sessionInput.durationMinutes,
          durationSeconds: sessionInput.durationSeconds,
          taskId: sessionInput.taskId ?? null,
          taskTitle: sessionInput.taskTitle ?? "",
          completedAt: sessionInput.completedAt || new Date().toISOString(),
          dateKey: sessionInput.dateKey || getTodayDateKey(),
        };
        pomodoroStore = {
          ...pomodoroStore,
          sessions: [record, ...pomodoroStore.sessions],
        };
        return pomodoroStore.sessions.map((s) => ({ ...s }));
      }),
  };

  const settings = {
    getInitialSnapshot: () => ({ ...settingsStore }),

    getSettings: () => settingsQueue(() => ({ ...settingsStore })),

    updateSettings: (partial) =>
      settingsQueue(() => {
        settingsStore = {
          ...settingsStore,
          ...partial,
        };
        return { ...settingsStore };
      }),

    resetSettings: () =>
      settingsQueue(() => {
        settingsStore = { ...DEFAULT_SETTINGS };
        return { ...settingsStore };
      }),
  };

  return {
    todo: wrapDomain("todo", todo, getSimulator),
    tag: wrapDomain("tag", tag, getSimulator),
    filter: wrapDomain("filter", filter, getSimulator),
    habit: wrapDomain("habit", habit, getSimulator),
    pomodoro: wrapDomain("pomodoro", pomodoro, getSimulator),
    settings: wrapDomain("settings", settings, getSimulator),
  };
};

export default createMemoryRepository;
