import {
  useOptionalTodoContext,
  useTranslation,
} from "../../../context/TodoContext";
import Button from "../../button/button";

const TaskItem = ({
  task,
  allGroups = [],
  onStatusChange,
  onDeleteTask,
  onEditTask,
}) => {
  const t = useTranslation();
  const todoCtx = useOptionalTodoContext();
  const isTaskMutating = todoCtx?.isMutating?.(`task:${task.id}`) ?? false;
  const isDeletingTask =
    todoCtx?.isActionPending?.(`todo:deleteTask:${task.id}`) ?? false;
  const isMovingTask =
    todoCtx?.isActionPending?.(`todo:moveTask:${task.id}`) ?? false;
  const handleEdit = (event) => {
    event.stopPropagation();
    if (!onEditTask) return;
    onEditTask(task);
  };

  const handleDelete = (event) => {
    event.stopPropagation();
    if (!onDeleteTask) return;
    onDeleteTask(task.id);
  };

  const handleStatusChange = (event) => {
    if (!onStatusChange) return;
    onStatusChange(task.id, event.target.value);
  };

  return (
    <div
      data-task-id={task.id}
      data-mutating={isTaskMutating ? "true" : undefined}
      aria-busy={isTaskMutating || undefined}
      className="border-0 rounded-lg px-2.5 py-3 flex flex-col gap-3 bg-[#e2ebf6] w-full min-w-0"
    >
      <div className="flex flex-wrap justify-between items-start gap-2 min-w-0 w-full">
        <h4 className="m-0 min-w-0 flex-1 text-sm font-semibold text-[#0f172a] wrap-anywhere">
          {task.title}
        </h4>
        <div className="flex gap-1.5 shrink-0">
          {onEditTask && (
            <Button
              variant="edit"
              disabled={isDeletingTask}
              className="text-xs px-2.5 py-1 rounded-md hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handleEdit}
            >
              {t("edit")}
            </Button>
          )}
          {onDeleteTask && (
            <Button
              variant="delete"
              disabled={isDeletingTask}
              className="text-xs px-2.5 py-1 rounded-md bg-[#eff6ff] text-[#ff0c30] border-0 hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handleDelete}
            >
              {t("delete")}
            </Button>
          )}
        </div>
      </div>

      {task.description && (
        <p className="w-full min-w-0 m-0 text-[13px] text-[#475569] whitespace-pre-wrap wrap-anywhere">
          <strong>{t("contentLabel")}</strong> {task.description}
        </p>
      )}

      <div className="flex justify-between items-center pt-1 text-xs">
        <span className="text-[#64748b]">
          <strong>{t("statusLabel")}</strong>
        </span>
        <select
          disabled={isDeletingTask || isMovingTask}
          className="bg-[#f1f5f9] border border-[#cbd5e1] rounded-md px-2 py-0.75 text-xs text-[#334155] cursor-pointer outline-none disabled:opacity-50 disabled:cursor-not-allowed"
          value={task.status}
          onChange={handleStatusChange}
        >
          {allGroups.map((group) => (
            <option key={group.id} value={group.id}>
              {group.title}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default TaskItem;
