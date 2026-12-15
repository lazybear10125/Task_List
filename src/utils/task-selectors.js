import {
  getOffsetDateKey,
  getTodayDateKey,
  getTomorrowDateKey,
  isOverdueDate,
  toLocalDateKey,
} from "./date-utils";

export const getTaskEffectiveRange = (task) => {
  const start = toLocalDateKey(task?.startDate);
  const due = toLocalDateKey(task?.dueDate);

  if (start && due) {
    return {
      hasDates: true,
      rangeStart: start,
      rangeEnd: due >= start ? due : start,
      missingStart: false,
      missingDue: false,
    };
  }
  if (start) {
    return {
      hasDates: true,
      rangeStart: start,
      rangeEnd: start,
      missingStart: false,
      missingDue: true,
    };
  }
  if (due) {
    return {
      hasDates: true,
      rangeStart: due,
      rangeEnd: due,
      missingStart: true,
      missingDue: false,
    };
  }
  return {
    hasDates: false,
    rangeStart: "",
    rangeEnd: "",
    missingStart: true,
    missingDue: true,
  };
};

export const doesTaskOccurOnDate = (task, dateKey) => {
  const { hasDates, rangeStart, rangeEnd } = getTaskEffectiveRange(task);
  if (!hasDates || !dateKey) return false;
  return dateKey >= rangeStart && dateKey <= rangeEnd;
};

export const PRIORITY_WEIGHT = {
  high: 3,
  medium: 2,
  low: 1,
  none: 0,
};

export const isTaskCompleted = (task, groupType) => {
  if (typeof task?.completed === "boolean") {
    return task.completed;
  }
  return groupType === "complete";
};

export const normalizeTaskView = (task, group) => {
  const groupType = group?.type || "";
  const completed = isTaskCompleted(task, groupType);
  return {
    ...task,
    priority: task.priority || "none",
    startDate: toLocalDateKey(task.startDate),
    dueDate: toLocalDateKey(task.dueDate),
    tagIds: Array.isArray(task.tagIds) ? task.tagIds : [],
    subtasks: Array.isArray(task.subtasks) ? task.subtasks : [],
    pinned: Boolean(task.pinned),
    completed,
    isCompleted: completed,
    inInbox: Boolean(task.inInbox || groupType === "inbox"),
    isImportant: Boolean(task.isImportant),
    isUrgent: Boolean(task.isUrgent),
    groupId: group?.id ?? task.status,
    groupTitle: group?.title || "",
    groupType,
  };
};

export const flattenTasks = (groups = []) =>
  groups.flatMap((group) =>
    (group.tasks || []).map((task) => normalizeTaskView(task, group)),
  );

export const getSmartListTasks = (groups = [], listType = "all-tasks") => {
  const allTasks = flattenTasks(groups);
  const todayKey = getTodayDateKey();
  const tomorrowKey = getTomorrowDateKey();
  const weekEndKey = getOffsetDateKey(7);

  switch (listType) {
    case "inbox":
      return allTasks.filter((task) => !task.isCompleted && task.inInbox);

    case "today":
      return allTasks.filter((task) => {
        if (task.isCompleted) return false;
        const activeDate = task.dueDate || task.startDate;
        return activeDate === todayKey;
      });

    case "tomorrow":
      return allTasks.filter((task) => {
        if (task.isCompleted) return false;
        const activeDate = task.dueDate || task.startDate;
        return activeDate === tomorrowKey;
      });

    case "next-7-days":
      return allTasks.filter((task) => {
        if (task.isCompleted) return false;
        const activeDate = task.dueDate || task.startDate;
        return (
          activeDate !== "" &&
          activeDate >= todayKey &&
          activeDate <= weekEndKey
        );
      });

    case "completed":
      return allTasks.filter((task) => task.isCompleted);

    case "all-tasks":
    default:
      return allTasks;
  }
};

export const getOverdueTasks = (groups = []) => {
  return flattenTasks(groups).filter((task) =>
    isOverdueDate(task.dueDate, task.isCompleted),
  );
};

export const getSidebarCounts = (groups = [], extraCounts = {}) => {
  return {
    groups: groups.length,
    inbox: getSmartListTasks(groups, "inbox").length,
    today: getSmartListTasks(groups, "today").length,
    tomorrow: getSmartListTasks(groups, "tomorrow").length,
    next7Days: getSmartListTasks(groups, "next-7-days").length,
    allTasks: getSmartListTasks(groups, "all-tasks").length,
    completed: getSmartListTasks(groups, "completed").length,
    tags: extraCounts.tags ?? 0,
    filters: extraCounts.filters ?? 0,
  };
};

export const DEFAULT_TASK_FILTERS = {
  keyword: "",
  priorities: [],
  groupIds: [],
  tagIds: [],
  completion: "all",
  dueFilter: "all",
  pinnedOnly: false,
};

export const filterTasks = (tasks = [], filters = {}, tags = []) => {
  const {
    keyword = "",
    priorities = [],
    groupIds = [],
    tagIds = [],
    completion = "all",
    dueFilter = "all",
    pinnedOnly = false,
  } = filters;

  const normalizedKeyword = keyword.trim().toLowerCase();
  const tagById = new Map(tags.map((tag) => [String(tag.id), tag]));
  const todayKey = getTodayDateKey();
  const tomorrowKey = getTomorrowDateKey();
  const weekEndKey = getOffsetDateKey(7);

  return tasks.filter((task) => {
    if (completion === "active" && task.isCompleted) return false;
    if (completion === "completed" && !task.isCompleted) return false;
    if (pinnedOnly && !task.pinned) return false;

    if (priorities.length > 0 && !priorities.includes(task.priority || "none")) {
      return false;
    }

    if (
      groupIds.length > 0 &&
      !groupIds.some((id) => String(id) === String(task.groupId))
    ) {
      return false;
    }

    if (
      tagIds.length > 0 &&
      !(task.tagIds || []).some((tid) =>
        tagIds.some((fid) => String(fid) === String(tid)),
      )
    ) {
      return false;
    }

    if (dueFilter !== "all") {
      const effectiveDate = task.dueDate || task.startDate;
      if (dueFilter === "overdue" && !isOverdueDate(task.dueDate, task.isCompleted)) {
        return false;
      }
      if (dueFilter === "today" && effectiveDate !== todayKey) {
        return false;
      }
      if (dueFilter === "tomorrow" && effectiveDate !== tomorrowKey) {
        return false;
      }
      if (
        dueFilter === "next7days" &&
        (!effectiveDate || effectiveDate < todayKey || effectiveDate > weekEndKey)
      ) {
        return false;
      }
      if (dueFilter === "no_date" && (task.dueDate || task.startDate)) {
        return false;
      }
    }

    if (normalizedKeyword !== "") {
      const taskTags = (task.tagIds || [])
        .map((id) => tagById.get(String(id))?.name || "")
        .join(" ")
        .toLowerCase();
      const statusWords = task.isCompleted ? "completed done" : "incomplete active todo";

      const matchesText =
        (task.title || "").toLowerCase().includes(normalizedKeyword) ||
        (task.description || "").toLowerCase().includes(normalizedKeyword) ||
        (task.groupTitle || "").toLowerCase().includes(normalizedKeyword) ||
        (task.priority || "").toLowerCase().includes(normalizedKeyword) ||
        taskTags.includes(normalizedKeyword) ||
        statusWords.includes(normalizedKeyword);

      if (!matchesText) return false;
    }

    return true;
  });
};

export const sortTasks = (tasks = [], sortBy = "default") => {
  const list = [...tasks];
  list.sort((a, b) => {
    const pinDiff = Number(Boolean(b.pinned)) - Number(Boolean(a.pinned));
    if (pinDiff !== 0) return pinDiff;

    if (sortBy === "priority_desc") {
      const pDiff =
        (PRIORITY_WEIGHT[b.priority] ?? 0) - (PRIORITY_WEIGHT[a.priority] ?? 0);
      if (pDiff !== 0) return pDiff;
    }

    if (sortBy === "due_date_asc") {
      const aDate = a.dueDate || a.startDate || "9999-99-99";
      const bDate = b.dueDate || b.startDate || "9999-99-99";
      if (aDate !== bDate) return aDate.localeCompare(bDate);
    }

    if (sortBy === "title_asc") {
      return (a.title || "").localeCompare(b.title || "");
    }

    if (sortBy === "group") {
      const gDiff = (a.groupTitle || "").localeCompare(b.groupTitle || "");
      if (gDiff !== 0) return gDiff;
    }

    if (sortBy === "completed_desc") {
      const aTime = a.completedAt || "";
      const bTime = b.completedAt || "";
      if (aTime !== bTime) return bTime.localeCompare(aTime);
    }

    return 0;
  });
  return list;
};

export const searchGroupsAndTasks = (groups = [], rawKeyword = "", tags = []) => {
  const keyword = (rawKeyword || "").trim().toLowerCase();
  if (!keyword) {
    return {
      matchingGroups: [],
      matchingTasks: [],
    };
  }

  const matchingGroups = groups.filter((group) =>
    (group.title || "").toLowerCase().includes(keyword),
  );

  const matchingTasks = filterTasks(
    flattenTasks(groups),
    { keyword },
    tags,
  );

  return {
    matchingGroups,
    matchingTasks,
  };
};
