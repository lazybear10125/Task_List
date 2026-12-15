import { Outlet } from "react-router-dom";

import { useTodoContext } from "../../context/TodoContext";
import GroupForm from "../group/group-form";
import TaskForm from "../group/task/task-form";
import Header from "../header/header";
import Modal from "../modal";
import Sidebar from "../sidebar/sidebar";

const MainLayout = () => {
  const {
    groups,
    tags,
    t,
    showGroupModal,
    showTaskModal,
    editGroup,
    editTask,
    defaultStatus,
    taskModalDefaults,
    handleAddTag,
    handleCloseGroupModal,
    handleSaveGroup,
    handleCloseTaskModal,
    handleSaveTask,
  } = useTodoContext();

  return (
    <div className="min-h-screen flex bg-[#f1f5f9] text-[#1e293b]">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <Header />

        <main className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
          <Outlet />
        </main>
      </div>

      <Modal
        isOpen={showGroupModal}
        onClose={handleCloseGroupModal}
        title={editGroup ? t("editGroup") : t("addGroup")}
      >
        <GroupForm
          groups={groups}
          groupToEdit={editGroup}
          onClose={handleCloseGroupModal}
          onSaveGroup={handleSaveGroup}
        />
      </Modal>

      <Modal
        isOpen={showTaskModal}
        onClose={handleCloseTaskModal}
        title={editTask ? t("editTask") : t("addTask")}
        maxWidthClass="max-w-xl"
      >
        <TaskForm
          groups={groups}
          tags={tags}
          defaultStatus={defaultStatus}
          defaultValuesOverride={taskModalDefaults}
          taskToEdit={editTask}
          onCreateTag={handleAddTag}
          onClose={handleCloseTaskModal}
          onSaveTask={handleSaveTask}
        />
      </Modal>
    </div>
  );
};

export default MainLayout;
