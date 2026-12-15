import { useEffect } from "react";

import { GroupList } from "../../components";
import { useTodoContext } from "../../context/TodoContext";

const TodoPage = () => {
  const {
    groups,
    pendingScrollGroupId,
    setPendingScrollGroupId,
    handleOpenAddGroupModal,
    handleOpenEditGroupModal,
    handleDeleteGroup,
    handleOpenAddTaskModal,
    handleOpenEditTaskModal,
    handleChangeStatus,
    handleDeleteTask,
  } = useTodoContext();

  useEffect(() => {
    if (pendingScrollGroupId == null) return;

    const targetExists = groups.some(
      (group) => String(group.id) === String(pendingScrollGroupId),
    );
    if (!targetExists) return;

    const frameId = requestAnimationFrame(() => {
      const element = document.getElementById(`group-${pendingScrollGroupId}`);
      if (element) {
        const headerOffset = 80;
        const elementTop =
          element.getBoundingClientRect().top + window.scrollY - headerOffset;
        window.scrollTo({
          top: Math.max(0, elementTop),
          behavior: "smooth",
        });
      }
      setPendingScrollGroupId(null);
    });

    return () => cancelAnimationFrame(frameId);
  }, [pendingScrollGroupId, groups, setPendingScrollGroupId]);

  return (
    <GroupList
      groups={groups}
      allGroups={groups}
      onStatusChange={handleChangeStatus}
      onAddTask={handleOpenAddTaskModal}
      onEditGroup={handleOpenEditGroupModal}
      onDeleteGroup={handleDeleteGroup}
      onDeleteTask={handleDeleteTask}
      onEditTask={handleOpenEditTaskModal}
      onOpenAddGroup={handleOpenAddGroupModal}
    />
  );
};

export default TodoPage;
