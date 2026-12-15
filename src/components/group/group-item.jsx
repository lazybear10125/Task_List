import GroupMenu from "./group-menu";
import TaskList from "./task/task-list";

const GroupItem = ({
  group,
  allGroups = [],
  onStatusChange,
  onAddTask,
  onEditGroup,
  onDeleteGroup,
  onDeleteTask,
  onEditTask,
}) => {
  return (
    <div
      id={`group-${group.id}`}
      className="bg-[#f8fafc] w-full min-w-0 border border-[#e2e8f0] rounded-xl p-4 flex flex-col"
    >
      <div className="flex justify-between items-center pb-3">
        <div className="flex items-center gap-2 m-0 text-base font-bold text-[#1e293b]">
          {group.title}
        </div>

        <GroupMenu
          group={group}
          onAddTask={onAddTask}
          onEditGroup={onEditGroup}
          onDeleteGroup={onDeleteGroup}
        />
      </div>

      <TaskList
        tasks={group?.tasks || []}
        allGroups={allGroups}
        onStatusChange={onStatusChange}
        onDeleteTask={onDeleteTask}
        onEditTask={onEditTask}
      />
    </div>
  );
};

export default GroupItem;
