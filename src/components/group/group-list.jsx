import { useTranslation } from "../../context/TodoContext";
import Button from "../button/button";
import GroupItem from "./group-item";

const GroupList = ({
  groups = [],
  allGroups = groups,
  onStatusChange,
  onAddTask,
  onEditGroup,
  onDeleteGroup,
  onDeleteTask,
  onEditTask,
  onOpenAddGroup,
}) => {
  const t = useTranslation();
  return (
    <div className="container mx-auto w-full min-w-0 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5 p-3 sm:p-4 lg:p-6 items-stretch overflow-x-hidden">
      {groups.map((group) => (
        <GroupItem
          key={group.id}
          group={group}
          allGroups={allGroups}
          onStatusChange={onStatusChange}
          onAddTask={onAddTask}
          onEditGroup={onEditGroup}
          onDeleteGroup={onDeleteGroup}
          onDeleteTask={onDeleteTask}
          onEditTask={onEditTask}
        />
      ))}

      <Button
        type="button"
        variant="add"
        aria-label={t("addGroup")}
        title={t("addGroup")}
        className="!p-0 w-9 h-9 self-start justify-self-start"
        onClick={() => onOpenAddGroup?.()}
      >
        <svg
          className="w-4 h-4 fill-current pointer-events-none"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 448 512"
          aria-hidden="true"
        >
          <path d="M256 80c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 144L48 224c-17.7 0-32 14.3-32 32s14.3 32 32 32l144 0 0 144c0 17.7 14.3 32 32 32s32-14.3 32-32l0-144 144 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-144 0 0-144z" />
        </svg>
      </Button>
    </div>
  );
};

export default GroupList;
