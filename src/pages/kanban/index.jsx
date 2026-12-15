import { useMemo, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Circle,
  Edit3,
  Filter,
  Flag,
  FolderPlus,
  GripVertical,
  Pin,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";

import { Button } from "../../components";
import { useTodoContext } from "../../context/TodoContext";
import { formatDisplayDate, isOverdueDate } from "../../utils/date-utils";
import {
  filterTasks,
  normalizeTaskView,
  sortTasks,
} from "../../utils/task-selectors";

const PRIORITY_BADGE = {
  high: "bg-red-50 text-red-700 border-red-200",
  medium: "bg-amber-50 text-amber-700 border-amber-200",
  low: "bg-blue-50 text-blue-700 border-blue-200",
  none: "",
};

const KanbanPage = () => {
  const {
    groups,
    tags,
    settings,
    t,
    isMutating,
    handleOpenAddTaskModal,
    handleOpenEditTaskModal,
    handleOpenAddGroupModal,
    handleDeleteTask,
    handleChangeStatus,
    handleToggleTaskComplete,
    handleToggleTaskPin,
  } = useTodoContext();

  const dateFormat = settings?.dateFormat || "MMM D, YYYY";
  const language = settings?.language || "en";

  const [priorityFilter, setPriorityFilter] = useState("all");
  const [tagFilter, setTagFilter] = useState("all");
  const [completionFilter, setCompletionFilter] = useState("all");
  const [keyword, setKeyword] = useState("");
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dragOverGroupId, setDragOverGroupId] = useState(null);

  const tagMap = useMemo(
    () => new Map(tags.map((tag) => [String(tag.id), tag])),
    [tags],
  );

  const priorityLabels = {
    high: t("priorityHigh"),
    medium: t("priorityMedium"),
    low: t("priorityLow"),
    none: t("priorityNone"),
  };

  const hasActiveFilter =
    priorityFilter !== "all" ||
    tagFilter !== "all" ||
    completionFilter !== "all" ||
    keyword.trim() !== "";

  const handleResetFilters = () => {
    setPriorityFilter("all");
    setTagFilter("all");
    setCompletionFilter("all");
    setKeyword("");
  };

  const columns = useMemo(() => {
    return groups.map((group) => {
      const normalized = (group.tasks || []).map((task) =>
        normalizeTaskView(task, group),
      );
      const filtered = filterTasks(
        normalized,
        {
          keyword,
          priorities: priorityFilter === "all" ? [] : [priorityFilter],
          tagIds: tagFilter === "all" ? [] : [tagFilter],
          completion: completionFilter,
        },
        tags,
      );
      return {
        group,
        totalCount: normalized.length,
        tasks: sortTasks(filtered, "default"),
      };
    });
  }, [groups, keyword, priorityFilter, tagFilter, completionFilter, tags]);

  const handleTaskDragStart = (event, taskId) => {
    setDraggedTaskId(taskId);
    event.dataTransfer.setData("text/task-id", String(taskId));
    event.dataTransfer.effectAllowed = "move";
  };

  const handleTaskDragEnd = () => {
    setDraggedTaskId(null);
    setDragOverGroupId(null);
  };

  const handleColumnDragOver = (event, groupId) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    if (String(dragOverGroupId) !== String(groupId)) {
      setDragOverGroupId(groupId);
    }
  };

  const handleColumnDrop = (event, targetGroupId) => {
    event.preventDefault();
    const droppedTaskId =
      event.dataTransfer.getData("text/task-id") || draggedTaskId;
    setDragOverGroupId(null);
    setDraggedTaskId(null);
    if (!droppedTaskId) return;
    handleChangeStatus(droppedTaskId, targetGroupId);
  };

  return (
    <div className="container mx-auto w-full min-w-0 p-3 sm:p-4 lg:p-6 space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-0">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder={t("filterTasksPlaceholder")}
            aria-label={t("filterTasksPlaceholder")}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs outline-none focus:border-blue-600 w-44"
          />

          <select
            aria-label={t("allPriorities")}
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 outline-none cursor-pointer"
          >
            <option value="all">{t("allPriorities")}</option>
            <option value="high">{t("priorityHigh")}</option>
            <option value="medium">{t("priorityMedium")}</option>
            <option value="low">{t("priorityLow")}</option>
            <option value="none">{t("priorityNone")}</option>
          </select>

          <select
            aria-label={t("allTags")}
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 outline-none cursor-pointer"
          >
            <option value="all">{t("allTags")}</option>
            {tags.map((tag) => (
              <option key={tag.id} value={tag.id}>
                #{tag.name}
              </option>
            ))}
          </select>

          <select
            aria-label={t("allStatuses")}
            value={completionFilter}
            onChange={(e) => setCompletionFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 outline-none cursor-pointer"
          >
            <option value="all">{t("allStatuses")}</option>
            <option value="active">{t("statusIncomplete")}</option>
            <option value="completed">{t("statusCompleted")}</option>
          </select>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              {t("reset")}
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="menu"
            onClick={handleOpenAddGroupModal}
            className="px-3! py-1.5! text-xs"
          >
            <FolderPlus className="w-3.5 h-3.5" />
            {t("addGroup")}
          </Button>
          <Button
            type="button"
            variant="add"
            onClick={() => handleOpenAddTaskModal()}
            className="px-3! py-1.5! text-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            {t("addTask")}
          </Button>
        </div>
      </div>

      {columns.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-3">
          <p className="m-0 text-sm text-slate-500">{t("noGroupsKanban")}</p>
          <Button type="button" variant="add" onClick={handleOpenAddGroupModal}>
            <FolderPlus className="w-4 h-4" />
            {t("createGroupBtn")}
          </Button>
        </div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4 items-start">
          {columns.map(({ group, tasks, totalCount }) => {
            const isDropTarget =
              dragOverGroupId != null &&
              String(dragOverGroupId) === String(group.id);

            return (
              <section
                key={group.id}
                data-kanban-group-id={group.id}
                onDragOver={(e) => handleColumnDragOver(e, group.id)}
                onDragLeave={() => setDragOverGroupId(null)}
                onDrop={(e) => handleColumnDrop(e, group.id)}
                className={`w-76 sm:w-80 shrink-0 rounded-xl border p-3.5 flex flex-col gap-3 transition-colors ${
                  isDropTarget
                    ? "border-blue-500 bg-blue-50/60"
                    : "border-slate-200 bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-between gap-2 pb-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <h3 className="m-0 text-sm font-bold text-slate-900 truncate">
                      {group.title}
                    </h3>
                    <span className="rounded-full bg-white border border-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-600 shrink-0">
                      {hasActiveFilter
                        ? `${tasks.length}/${totalCount}`
                        : totalCount}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOpenAddTaskModal(group.id)}
                    aria-label={`${t("addTask")} (${group.title})`}
                    title={`${t("addTask")} (${group.title})`}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-blue-600 bg-transparent border-0 cursor-pointer transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-col gap-2.5 min-h-24">
                  {tasks.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-slate-300 bg-white/60 py-6 px-3 text-center text-xs text-slate-400">
                      {t("dropTasksHere")}
                    </div>
                  ) : (
                    tasks.map((task) => {
                      const isTaskBusy = isMutating?.(`task:${task.id}`) ?? false;
                      const isDragging =
                        String(draggedTaskId) === String(task.id);
                      const taskTags = (task.tagIds || [])
                        .map((id) => tagMap.get(String(id)))
                        .filter(Boolean);
                      const overdue = isOverdueDate(
                        task.dueDate,
                        task.isCompleted,
                      );
                      const doneSubs = (task.subtasks || []).filter(
                        (s) => s.completed,
                      ).length;

                      return (
                        <article
                          key={task.id}
                          draggable
                          data-kanban-task-id={task.id}
                          data-mutating={isTaskBusy ? "true" : undefined}
                          aria-busy={isTaskBusy || undefined}
                          onDragStart={(e) => handleTaskDragStart(e, task.id)}
                          onDragEnd={handleTaskDragEnd}
                          className={`rounded-xl border bg-white p-3 space-y-2.5 shadow-2xs cursor-grab active:cursor-grabbing transition-opacity ${
                            isDragging ? "opacity-50" : "opacity-100"
                          } ${
                            task.pinned
                              ? "border-amber-300"
                              : "border-slate-200 hover:border-slate-300"
                          }`}
                        >
                          <div className="flex items-start gap-2">
                            <GripVertical className="w-3.5 h-3.5 text-slate-300 mt-1 shrink-0" />

                            <button
                              type="button"
                              onClick={() => handleToggleTaskComplete(task.id)}
                              aria-label={
                                task.isCompleted
                                  ? t("restoreTask")
                                  : t("completeTask")
                              }
                              className="mt-0.5 p-0 border-0 bg-transparent cursor-pointer text-slate-400 hover:text-blue-600 shrink-0"
                            >
                              {task.isCompleted ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                              ) : (
                                <Circle className="w-4 h-4" />
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleOpenEditTaskModal(task)}
                              className="flex-1 min-w-0 text-left bg-transparent border-0 p-0 cursor-pointer"
                            >
                              <h4
                                className={`m-0 text-sm font-semibold wrap-anywhere ${
                                  task.isCompleted
                                    ? "line-through text-slate-400"
                                    : "text-slate-900"
                                }`}
                              >
                                {task.title}
                              </h4>
                              {task.description && (
                                <p className="m-0 mt-1 text-xs text-slate-500 line-clamp-2 wrap-anywhere">
                                  {task.description}
                                </p>
                              )}
                            </button>
                          </div>

                          {(task.priority !== "none" ||
                            task.dueDate ||
                            task.startDate ||
                            taskTags.length > 0 ||
                            (task.subtasks || []).length > 0) && (
                            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                              {task.priority && task.priority !== "none" && (
                                <span
                                  className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-medium ${PRIORITY_BADGE[task.priority]}`}
                                >
                                  <Flag className="w-2.5 h-2.5" />
                                  {priorityLabels[task.priority]}
                                </span>
                              )}

                              {(task.dueDate || task.startDate) && (
                                <span
                                  className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-medium ${
                                    overdue
                                      ? "bg-red-50 text-red-700"
                                      : "bg-slate-100 text-slate-600"
                                  }`}
                                >
                                  <Calendar className="w-2.5 h-2.5" />
                                  {formatDisplayDate(
                                    task.dueDate || task.startDate,
                                    dateFormat,
                                    language,
                                  )}
                                </span>
                              )}

                              {(task.subtasks || []).length > 0 && (
                                <span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-600">
                                  {doneSubs}/{task.subtasks.length}
                                </span>
                              )}

                              {taskTags.map((tag) => (
                                <span
                                  key={tag.id}
                                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-1.5 py-0.5 font-medium text-slate-700"
                                >
                                  <span
                                    className="w-1.5 h-1.5 rounded-full"
                                    style={{ backgroundColor: tag.color }}
                                  />
                                  {tag.name}
                                </span>
                              ))}
                            </div>
                          )}

                          <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100">
                            <select
                              aria-label={`${t("moveLabel")} ${task.title}`}
                              value={task.status}
                              onChange={(e) =>
                                handleChangeStatus(task.id, e.target.value)
                              }
                              className="max-w-32 rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] text-slate-600 outline-none cursor-pointer"
                            >
                              {groups.map((g) => (
                                <option key={g.id} value={g.id}>
                                  {g.title}
                                </option>
                              ))}
                            </select>

                            <div className="flex items-center gap-0.5">
                              <button
                                type="button"
                                onClick={() => handleToggleTaskPin(task.id)}
                                aria-label={
                                  task.pinned ? t("unpinTask") : t("pinTask")
                                }
                                className={`p-1 rounded border-0 cursor-pointer ${
                                  task.pinned
                                    ? "bg-amber-50 text-amber-600"
                                    : "bg-transparent text-slate-400 hover:bg-slate-100"
                                }`}
                              >
                                <Pin className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenEditTaskModal(task)}
                                aria-label={`${t("edit")} ${task.title}`}
                                className="p-1 rounded bg-transparent text-slate-400 hover:bg-blue-50 hover:text-blue-600 border-0 cursor-pointer"
                              >
                                <Edit3 className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteTask(task.id)}
                                aria-label={`${t("delete")} ${task.title}`}
                                className="p-1 rounded bg-transparent text-slate-400 hover:bg-red-50 hover:text-red-600 border-0 cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default KanbanPage;
