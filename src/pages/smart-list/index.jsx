import { useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { AlertTriangle, Plus } from "lucide-react";

import { Button } from "../../components";
import SmartTaskRow from "../../components/task/smart-task-row";
import TaskToolbar from "../../components/task/task-toolbar";
import { ROUTE_LABEL_KEYS, ROUTE_SUBTITLE_KEYS } from "../../constants/i18n";
import { APP_ROUTES, getPageMeta } from "../../constants/navigation";
import { useTodoContext } from "../../context/TodoContext";
import { getTodayDateKey, getTomorrowDateKey } from "../../utils/date-utils";
import {
  filterTasks,
  getOverdueTasks,
  getSmartListTasks,
  sortTasks,
} from "../../utils/task-selectors";

const PATH_TO_SMART_LIST = {
  [APP_ROUTES.INBOX]: "inbox",
  [APP_ROUTES.TODAY]: "today",
  [APP_ROUTES.TOMORROW]: "tomorrow",
  [APP_ROUTES.NEXT_7_DAYS]: "next-7-days",
  [APP_ROUTES.ALL_TASKS]: "all-tasks",
  [APP_ROUTES.COMPLETED]: "completed",
};

const SmartListPage = () => {
  const location = useLocation();
  const listType = PATH_TO_SMART_LIST[location.pathname] || "all-tasks";
  const pageMeta = getPageMeta(location.pathname);
  const Icon = pageMeta.icon;

  const {
    groups,
    tags,
    t,
    handleOpenAddTaskModal,
    handleOpenEditTaskModal,
    handleDeleteTask,
    handleChangeStatus,
    handleToggleTaskComplete,
    handleToggleTaskPin,
    handleToggleSubtask,
    selectGroup,
  } = useTodoContext();

  const pageTitle = ROUTE_LABEL_KEYS[location.pathname]
    ? t(ROUTE_LABEL_KEYS[location.pathname])
    : pageMeta.title;
  const pageSubtitle = ROUTE_SUBTITLE_KEYS[location.pathname]
    ? t(ROUTE_SUBTITLE_KEYS[location.pathname])
    : pageMeta.subtitle;

  const [sortBy, setSortBy] = useState(
    listType === "completed" ? "completed_desc" : "default",
  );
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [tagFilter, setTagFilter] = useState("all");

  const baseTasks = useMemo(
    () => getSmartListTasks(groups, listType),
    [groups, listType],
  );

  const overdueTasks = useMemo(
    () => (listType === "today" ? getOverdueTasks(groups) : []),
    [groups, listType],
  );

  const visibleTasks = useMemo(() => {
    const filtered = filterTasks(
      baseTasks,
      {
        priorities: priorityFilter === "all" ? [] : [priorityFilter],
        tagIds: tagFilter === "all" ? [] : [tagFilter],
      },
      tags,
    );
    return sortTasks(filtered, sortBy);
  }, [baseTasks, priorityFilter, tagFilter, tags, sortBy]);

  const handleResetToolbar = () => {
    setPriorityFilter("all");
    setTagFilter("all");
    setSortBy(listType === "completed" ? "completed_desc" : "default");
  };

  const handleQuickAddForList = () => {
    if (listType === "inbox") {
      handleOpenAddTaskModal({ inInbox: true });
      return;
    }
    if (listType === "today" || listType === "next-7-days") {
      handleOpenAddTaskModal({ dueDate: getTodayDateKey() });
      return;
    }
    if (listType === "tomorrow") {
      handleOpenAddTaskModal({ dueDate: getTomorrowDateKey() });
      return;
    }
    if (listType === "completed") {
      handleOpenAddTaskModal({ completed: true });
      return;
    }
    handleOpenAddTaskModal();
  };

  return (
    <div className="container mx-auto w-full min-w-0 p-3 sm:p-4 lg:p-6 space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Icon className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <h2 className="m-0 text-lg font-bold text-slate-900">
              {pageTitle} ({baseTasks.length})
            </h2>
            <p className="m-0 mt-0.5 text-xs sm:text-sm text-slate-500">
              {pageSubtitle}
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="add"
          onClick={handleQuickAddForList}
          className="shrink-0"
        >
          <Plus className="w-4 h-4" />
          {t("addTask")}
        </Button>
      </div>

      {listType === "today" && overdueTasks.length > 0 && (
        <section className="rounded-xl border border-red-200 bg-red-50/50 p-4 space-y-3">
          <div className="flex items-center gap-2 text-red-700">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <h3 className="m-0 text-sm font-bold">
              {t("overdueTitle", { count: overdueTasks.length })}
            </h3>
          </div>
          <div className="space-y-2.5">
            {sortTasks(overdueTasks, "due_date_asc").map((task) => (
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
        </section>
      )}

      <TaskToolbar
        sortBy={sortBy}
        onSortChange={setSortBy}
        priorityFilter={priorityFilter}
        onPriorityFilterChange={setPriorityFilter}
        tagFilter={tagFilter}
        onTagFilterChange={setTagFilter}
        tags={tags}
        totalCount={baseTasks.length}
        filteredCount={visibleTasks.length}
        onResetFilters={handleResetToolbar}
      />

      {visibleTasks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-3">
          <p className="m-0 text-sm font-medium text-slate-600">
            {baseTasks.length === 0
              ? t("noTasksInList", { title: pageTitle })
              : t("noTasksMatchFilter")}
          </p>
          <div className="flex items-center justify-center gap-2">
            {baseTasks.length > 0 && (
              <Button
                type="button"
                variant="cancel"
                onClick={handleResetToolbar}
              >
                {t("resetFilters")}
              </Button>
            )}
            <Button
              type="button"
              variant="add"
              onClick={handleQuickAddForList}
            >
              <Plus className="w-4 h-4" />
              {t("addTask")}
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          {visibleTasks.map((task) => (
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
  );
};

export default SmartListPage;
