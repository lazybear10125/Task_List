export const flattenTasks = (groups = []) =>
  groups.flatMap((group) =>
    (group.tasks || []).map((task) => ({
      ...task,
      groupId: group.id,
      groupTitle: group.title,
      groupType: group.type,
    })),
  );

const toDateKey = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const getSidebarCounts = (groups = []) => {
  const allTasks = flattenTasks(groups);

  const now = new Date();
  const todayKey = toDateKey(now);

  const tomorrowDate = new Date(now);
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrowKey = toDateKey(tomorrowDate);

  const weekEndDate = new Date(now);
  weekEndDate.setDate(weekEndDate.getDate() + 7);
  const weekEndKey = toDateKey(weekEndDate);

  const completedCount = allTasks.filter(
    (task) => task.completed === true || task.groupType === "complete",
  ).length;

  const inboxCount = allTasks.filter(
    (task) => task.inInbox === true || task.groupType === "inbox",
  ).length;

  const todayCount = allTasks.filter((task) => {
    const dueKey = toDateKey(task.dueDate);
    return dueKey !== "" && dueKey === todayKey;
  }).length;

  const tomorrowCount = allTasks.filter((task) => {
    const dueKey = toDateKey(task.dueDate);
    return dueKey !== "" && dueKey === tomorrowKey;
  }).length;

  const next7DaysCount = allTasks.filter((task) => {
    const dueKey = toDateKey(task.dueDate);
    return dueKey !== "" && dueKey >= todayKey && dueKey <= weekEndKey;
  }).length;

  return {
    groups: groups.length,
    inbox: inboxCount,
    today: todayCount,
    tomorrow: tomorrowCount,
    next7Days: next7DaysCount,
    allTasks: allTasks.length,
    completed: completedCount,
  };
};

export const searchGroupsAndTasks = (groups = [], rawKeyword = "") => {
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

  const matchingTasks = flattenTasks(groups).filter((task) => {
    const titleMatch = (task.title || "").toLowerCase().includes(keyword);
    const descriptionMatch = (task.description || "")
      .toLowerCase()
      .includes(keyword);
    return titleMatch || descriptionMatch;
  });

  return {
    matchingGroups,
    matchingTasks,
  };
};
