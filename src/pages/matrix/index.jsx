import { useMemo, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Circle,
  Edit3,
  Filter,
  Flag,
  Folder,
  GripVertical,
  Plus,
  RotateCcw,
} from "lucide-react";

import { useTodoContext } from "../../context/TodoContext";
import { formatDisplayDate, isOverdueDate } from "../../utils/date-utils";
import {
  filterTasks,
  flattenTasks,
  sortTasks,
} from "../../utils/task-selectors";

const getTaskQuadrantId = (task) => {
  if (task.isImportant && task.isUrgent) return "q1";
  if (task.isImportant && !task.isUrgent) return "q2";
  if (!task.isImportant && task.isUrgent) return "q3";
  return "q4";
};

const MatrixPage = () => {
  const {
    groups,
    tags,
    settings,
    t,
    isMutating,
    handleOpenAddTaskModal,
    handleOpenEditTaskModal,
    handleToggleTaskComplete,
    handleUpdateTaskQuadrant,
  } = useTodoContext();

  const dateFormat = settings?.dateFormat || "MMM D, YYYY";
  const language = settings?.language || "en";

  const quadrants = useMemo(
    () => [
      {
        id: "q1",
        title: t("matrixQ1Title"),
        subtitle: t("matrixQ1Sub"),
        isImportant: true,
        isUrgent: true,
        borderClass: "border-red-200",
        headerClass: "bg-red-50 text-red-800 border-red-200",
        badgeClass: "bg-red-100 text-red-700",
      },
      {
        id: "q2",
        title: t("matrixQ2Title"),
        subtitle: t("matrixQ2Sub"),
        isImportant: true,
        isUrgent: false,
        borderClass: "border-blue-200",
        headerClass: "bg-blue-50 text-blue-800 border-blue-200",
        badgeClass: "bg-blue-100 text-blue-700",
      },
      {
        id: "q3",
        title: t("matrixQ3Title"),
        subtitle: t("matrixQ3Sub"),
        isImportant: false,
        isUrgent: true,
        borderClass: "border-amber-200",
        headerClass: "bg-amber-50 text-amber-800 border-amber-200",
        badgeClass: "bg-amber-100 text-amber-700",
      },
      {
        id: "q4",
        title: t("matrixQ4Title"),
        subtitle: t("matrixQ4Sub"),
        isImportant: false,
        isUrgent: false,
        borderClass: "border-slate-200",
        headerClass: "bg-slate-100 text-slate-800 border-slate-200",
        badgeClass: "bg-slate-200 text-slate-700",
      },
    ],
    [t],
  );

  const priorityLabels = {
    high: t("priorityHigh"),
    medium: t("priorityMedium"),
    low: t("priorityLow"),
    none: t("priorityNone"),
  };

  const [groupFilter, setGroupFilter] = useState("all");
  const [tagFilter, setTagFilter] = useState("all");
  const [completionFilter, setCompletionFilter] = useState("active");
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dragOverQuadrant, setDragOverQuadrant] = useState(null);

  const tagMap = useMemo(
    () => new Map(tags.map((tag) => [String(tag.id), tag])),
    [tags],
  );

  const allTasks = useMemo(() => flattenTasks(groups), [groups]);

  const filteredTasks = useMemo(() => {
    const filtered = filterTasks(
      allTasks,
      {
        groupIds: groupFilter === "all" ? [] : [groupFilter],
        tagIds: tagFilter === "all" ? [] : [tagFilter],
        completion: completionFilter,
      },
      tags,
    );
    return sortTasks(filtered, "priority_desc");
  }, [allTasks, groupFilter, tagFilter, completionFilter, tags]);

  const tasksByQuadrant = useMemo(() => {
    const buckets = { q1: [], q2: [], q3: [], q4: [] };
    for (const task of filteredTasks) {
      buckets[getTaskQuadrantId(task)].push(task);
    }
    return buckets;
  }, [filteredTasks]);

  const hasActiveFilter =
    groupFilter !== "all" ||
    tagFilter !== "all" ||
    completionFilter !== "active";

  const handleResetFilters = () => {
    setGroupFilter("all");
    setTagFilter("all");
    setCompletionFilter("active");
  };

  const handleDragStart = (event, taskId) => {
    setDraggedTaskId(taskId);
    event.dataTransfer.setData("text/task-id", String(taskId));
    event.dataTransfer.effectAllowed = "move";
  };

  const handleDragEnd = () => {
    setDraggedTaskId(null);
    setDragOverQuadrant(null);
  };

  const handleDropQuadrant = (event, quadrant) => {
    event.preventDefault();
    const taskId = event.dataTransfer.getData("text/task-id") || draggedTaskId;
    setDragOverQuadrant(null);
    setDraggedTaskId(null);
    if (!taskId) return;
    handleUpdateTaskQuadrant(taskId, {
      isImportant: quadrant.isImportant,
      isUrgent: quadrant.isUrgent,
    });
  };

  return (
    <div className="container mx-auto w-full min-w-0 p-3 sm:p-4 lg:p-6 space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />

          <select
            aria-label={t("allGroupsFilter")}
            value={groupFilter}
            onChange={(e) => setGroupFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 outline-none cursor-pointer"
          >
            <option value="all">{t("allGroupsFilter")}</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.title}
              </option>
            ))}
          </select>

          <select
            aria-label={t("allTags")}
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 outline-none cursor-pointer"
          >
            <option value="all">{t("allTags")}</option>
            {tags.map((tagItem) => (
              <option key={tagItem.id} value={tagItem.id}>
                #{tagItem.name}
              </option>
            ))}
          </select>

          <select
            aria-label={t("allStatuses")}
            value={completionFilter}
            onChange={(e) => setCompletionFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 outline-none cursor-pointer"
          >
            <option value="active">{t("incompleteTasks")}</option>
            <option value="completed">{t("completedTasks")}</option>
            <option value="all">{t("allTasks")}</option>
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

        <span className="text-xs font-medium text-slate-500">
          {t("matrixShowingCount", { count: filteredTasks.length })}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-5">
        {quadrants.map((quadrant) => {
          const items = tasksByQuadrant[quadrant.id] || [];
          const isDropTarget = dragOverQuadrant === quadrant.id;

          return (
            <section
              key={quadrant.id}
              data-matrix-quadrant={quadrant.id}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverQuadrant(quadrant.id);
              }}
              onDragLeave={() => setDragOverQuadrant(null)}
              onDrop={(e) => handleDropQuadrant(e, quadrant)}
              className={`rounded-2xl border bg-white flex flex-col min-h-72 overflow-hidden transition-colors ${
                isDropTarget
                  ? "border-blue-500 ring-2 ring-blue-100"
                  : quadrant.borderClass
              }`}
            >
              <div
                className={`px-4 py-3 border-b flex items-center justify-between gap-2 ${quadrant.headerClass}`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="m-0 text-sm font-bold truncate">
                      {quadrant.title}
                    </h2>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold shrink-0 ${quadrant.badgeClass}`}
                    >
                      {items.length}
                    </span>
                  </div>
                  <p className="m-0 text-[11px] opacity-80">
                    {quadrant.subtitle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleOpenAddTaskModal({
                      isImportant: quadrant.isImportant,
                      isUrgent: quadrant.isUrgent,
                    })
                  }
                  aria-label={`Add task to ${quadrant.title}`}
                  title={`${t("addTask")} (${quadrant.title})`}
                  className="rounded-lg p-1.5 bg-white/70 hover:bg-white text-slate-700 border-0 cursor-pointer shrink-0"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3 space-y-2 flex-1 max-h-96 overflow-y-auto">
                {items.length === 0 ? (
                  <div className="h-full min-h-40 flex items-center justify-center rounded-xl border border-dashed border-slate-200 text-xs text-slate-400">
                    {t("matrixEmptyQuadrant")}
                  </div>
                ) : (
                  items.map((task) => {
                    const isTaskBusy = isMutating?.(`task:${task.id}`) ?? false;
                    const overdue = isOverdueDate(
                      task.dueDate,
                      task.isCompleted,
                    );
                    const taskTags = (task.tagIds || [])
                      .map((id) => tagMap.get(String(id)))
                      .filter(Boolean);

                    return (
                      <article
                        key={task.id}
                        draggable
                        data-matrix-task-id={task.id}
                        data-mutating={isTaskBusy ? "true" : undefined}
                        aria-busy={isTaskBusy || undefined}
                        onDragStart={(e) => handleDragStart(e, task.id)}
                        onDragEnd={handleDragEnd}
                        className={`rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2 cursor-grab active:cursor-grabbing ${
                          String(draggedTaskId) === String(task.id)
                            ? "opacity-50"
                            : ""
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
                            <h3
                              className={`m-0 text-xs sm:text-sm font-semibold wrap-anywhere ${
                                task.isCompleted
                                  ? "line-through text-slate-400"
                                  : "text-slate-900"
                              }`}
                            >
                              {task.title}
                            </h3>
                            {task.description && (
                              <p className="m-0 mt-0.5 text-[11px] text-slate-500 truncate">
                                {task.description}
                              </p>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleOpenEditTaskModal(task)}
                            aria-label={`${t("edit")} ${task.title}`}
                            className="p-1 rounded text-slate-400 hover:text-blue-600 bg-transparent border-0 cursor-pointer shrink-0"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 rounded bg-white border border-slate-200 px-1.5 py-0.5 text-slate-600">
                              <Folder className="w-2.5 h-2.5" />
                              {task.groupTitle}
                            </span>

                            {task.priority && task.priority !== "none" && (
                              <span className="inline-flex items-center gap-1 rounded bg-white border border-slate-200 px-1.5 py-0.5 text-slate-700">
                                <Flag className="w-2.5 h-2.5" />
                                {priorityLabels[task.priority]}
                              </span>
                            )}

                            {(task.dueDate || task.startDate) && (
                              <span
                                className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 ${
                                  overdue
                                    ? "bg-red-50 text-red-700"
                                    : "bg-white border border-slate-200 text-slate-600"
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

                            {taskTags.map((tag) => (
                              <span
                                key={tag.id}
                                className="inline-flex items-center gap-1 rounded-full bg-white border border-slate-200 px-1.5 py-0.5 text-slate-600"
                              >
                                <span
                                  className="w-1.5 h-1.5 rounded-full"
                                  style={{ backgroundColor: tag.color }}
                                />
                                {tag.name}
                              </span>
                            ))}
                          </div>

                          <select
                            aria-label={`${t("moveLabel")} ${task.title}`}
                            value={quadrant.id}
                            onChange={(e) => {
                              const nextQ = quadrants.find(
                                (q) => q.id === e.target.value,
                              );
                              if (nextQ) {
                                handleUpdateTaskQuadrant(task.id, {
                                  isImportant: nextQ.isImportant,
                                  isUrgent: nextQ.isUrgent,
                                });
                              }
                            }}
                            className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] text-slate-600 outline-none cursor-pointer"
                          >
                            {quadrants.map((q) => (
                              <option key={q.id} value={q.id}>
                                {q.title}
                              </option>
                            ))}
                          </select>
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
    </div>
  );
};

export default MatrixPage;
