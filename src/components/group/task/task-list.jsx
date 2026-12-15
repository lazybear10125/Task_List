import { useTranslation } from "../../../context/TodoContext";
import TaskItem from "./task-item";

const TaskList = ({
  tasks = [],
  allGroups = [],
  onStatusChange,
  onDeleteTask,
  onEditTask,
}) => {
  const t = useTranslation();
  const isEmpty = tasks.length === 0;

  return (
    <div className="flex flex-col gap-4 mt-3.5 min-h-20 w-full min-w-0 flex-1">
      {isEmpty ? (
        <div className="text-center text-[#94a3b8] text-[13px] py-6 px-2 border border-dashed border-[#cbd5e1] rounded-lg">
          {t("noTasksYet")}
        </div>
      ) : (
        tasks.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            allGroups={allGroups}
            onStatusChange={onStatusChange}
            onDeleteTask={onDeleteTask}
            onEditTask={onEditTask}
          />
        ))
      )}
    </div>
  );
};

export default TaskList;
