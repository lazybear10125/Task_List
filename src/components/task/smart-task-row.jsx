import {
  Calendar,
  CheckCircle2,
  Circle,
  Edit3,
  Flag,
  Folder,
  Inbox,
  Pin,
  RotateCcw,
  Trash2,
} from "lucide-react";

import { useTodoContext } from "../../context/TodoContext";
import { formatDisplayDate, isOverdueDate } from "../../utils/date-utils";

const PRIORITY_STYLES = {
  high: {
    labelKey: "priorityHigh",
    className: "bg-red-50 text-red-700 border-red-200",
  },
  medium: {
    labelKey: "priorityMedium",
    className: "bg-amber-50 text-amber-700 border-amber-200",
  },
  low: {
    labelKey: "priorityLow",
    className: "bg-blue-50 text-blue-700 border-blue-200",
  },
  none: null,
};

const SmartTaskRow = ({
  task,
  allGroups = [],
  tags = [],
  onToggleComplete,
  onTogglePin,
  onToggleSubtask,
  onStatusChange,
  onEditTask,
  onDeleteTask,
  onSelectGroup,
}) => {
  const { settings, t, isMutating, isActionPending } = useTodoContext();
  const isTaskMutating = isMutating?.(`task:${task.id}`) ?? false;
  const isDeletingTask = isActionPending?.(`todo:deleteTask:${task.id}`) ?? false;
  const isCompletePending =
    isActionPending?.(`todo:complete:${task.id}`) ?? false;
  const isPinPending = isActionPending?.(`todo:pin:${task.id}`) ?? false;
  const isMovePending = isActionPending?.(`todo:moveTask:${task.id}`) ?? false;
  const dateFormat = settings?.dateFormat || "MMM D, YYYY";
  const language = settings?.language || "en";
  const tagMap = new Map(tags.map((tag) => [String(tag.id), tag]));
  const taskTags = (task.tagIds || [])
    .map((id) => tagMap.get(String(id)))
    .filter(Boolean);

  const priorityMeta = PRIORITY_STYLES[task.priority || "none"];
  const overdue = isOverdueDate(task.dueDate, task.isCompleted);
  const completedSubtasks = (task.subtasks || []).filter(
    (s) => s.completed,
  ).length;

  return (
    <div
      data-task-id={task.id}
      data-mutating={isTaskMutating ? "true" : undefined}
      aria-busy={isTaskMutating || undefined}
      className={`rounded-xl border p-3.5 sm:p-4 transition-colors bg-white ${
        task.pinned ? "border-amber-300 shadow-xs" : "border-slate-200"
      }`}
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          disabled={isDeletingTask || isCompletePending}
          onClick={() => onToggleComplete?.(task.id)}
          aria-label={task.isCompleted ? t("restoreTask") : t("completeTask")}
          title={task.isCompleted ? t("restoreTask") : t("completeTask")}
          className="mt-0.5 p-0 border-0 bg-transparent cursor-pointer text-slate-400 hover:text-blue-600 shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {task.isCompleted ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          ) : (
            <Circle className="w-5 h-5" />
          )}
        </button>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div className="min-w-0 flex-1">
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
                <p className="m-0 mt-1 text-xs text-slate-500 whitespace-pre-wrap wrap-anywhere">
                  {task.description}
                </p>
              )}
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                disabled={isDeletingTask || isPinPending}
                onClick={() => onTogglePin?.(task.id)}
                aria-label={task.pinned ? t("unpinTask") : t("pinTask")}
                title={task.pinned ? t("unpinTask") : t("pinTask")}
                className={`rounded-md p-1.5 border-0 cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                  task.pinned
                    ? "bg-amber-50 text-amber-600 hover:bg-amber-100"
                    : "bg-transparent text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                }`}
              >
                <Pin className="w-3.5 h-3.5" />
              </button>

              {task.isCompleted && (
                <button
                  type="button"
                  disabled={isDeletingTask || isCompletePending}
                  onClick={() => onToggleComplete?.(task.id)}
                  aria-label={t("restoreTask")}
                  title={t("restoreTask")}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <RotateCcw className="w-3 h-3" />
                  {t("restore")}
                </button>
              )}

              <button
                type="button"
                disabled={isDeletingTask}
                onClick={() => onEditTask?.(task)}
                aria-label={t("edit")}
                title={t("edit")}
                className="rounded-md p-1.5 bg-transparent text-slate-500 hover:bg-blue-50 hover:text-blue-600 border-0 cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                disabled={isDeletingTask}
                onClick={() => onDeleteTask?.(task.id)}
                aria-label={t("delete")}
                title={t("delete")}
                className="rounded-md p-1.5 bg-transparent text-slate-500 hover:bg-red-50 hover:text-red-600 border-0 cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {task.groupTitle && (
              <button
                type="button"
                onClick={() => onSelectGroup?.(task.groupId)}
                className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-slate-700 hover:bg-slate-200 border-0 cursor-pointer font-medium"
                title={task.groupTitle}
              >
                <Folder className="w-3 h-3 text-slate-500" />
                <span>{task.groupTitle}</span>
              </button>
            )}

            {task.inInbox && (
              <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-blue-700 font-medium">
                <Inbox className="w-3 h-3" />
                {t("inbox")}
              </span>
            )}

            {priorityMeta && (
              <span
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-medium ${priorityMeta.className}`}
              >
                <Flag className="w-3 h-3" />
                {t(priorityMeta.labelKey)}
              </span>
            )}

            {(task.startDate || task.dueDate) && (
              <span
                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-medium ${
                  overdue
                    ? "bg-red-50 text-red-700"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                <Calendar className="w-3 h-3" />
                {task.startDate && !task.dueDate
                  ? `${t("startPrefix")} ${formatDisplayDate(task.startDate, dateFormat, language)}`
                  : task.startDate && task.dueDate
                    ? `${formatDisplayDate(task.startDate, dateFormat, language)} → ${formatDisplayDate(task.dueDate, dateFormat, language)}`
                    : `${t("duePrefix")} ${formatDisplayDate(task.dueDate, dateFormat, language)}`}
                {overdue ? ` (${t("overdueTag")})` : ""}
              </span>
            )}

            {taskTags.map((tag) => (
              <span
                key={tag.id}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-0.5 text-slate-700 font-medium"
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: tag.color }}
                />
                {tag.name}
              </span>
            ))}

            <div className="ml-auto flex items-center gap-1.5">
              <span className="text-[11px] text-slate-400">
                {t("moveLabel")}
              </span>
              <select
                aria-label={`${t("moveLabel")} ${task.title}`}
                disabled={isDeletingTask || isMovePending}
                value={task.status}
                onChange={(e) => onStatusChange?.(task.id, e.target.value)}
                className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs text-slate-700 cursor-pointer outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {allGroups.map((group) => (
                  <option key={group.id} value={group.id}>
                    {group.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {task.subtasks && task.subtasks.length > 0 && (
            <div className="pt-1.5 border-t border-slate-100 space-y-1">
              <p className="m-0 text-[11px] font-semibold text-slate-400">
                {t("subtasksCount", {
                  done: completedSubtasks,
                  total: task.subtasks.length,
                })}
              </p>
              <div className="flex flex-wrap gap-2">
                {task.subtasks.map((sub) => (
                  <label
                    key={sub.id}
                    className="inline-flex items-center gap-1.5 rounded-md bg-slate-50 px-2 py-1 text-xs text-slate-700 cursor-pointer border border-slate-200"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(sub.completed)}
                      onChange={() => onToggleSubtask?.(task.id, sub.id)}
                      className="rounded border-slate-300 cursor-pointer"
                    />
                    <span
                      className={
                        sub.completed ? "line-through text-slate-400" : ""
                      }
                    >
                      {sub.title}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SmartTaskRow;
