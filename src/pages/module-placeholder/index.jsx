import { useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FolderPlus, LayoutGrid, Plus } from "lucide-react";

import { Button } from "../../components";
import { APP_ROUTES, getPageMeta } from "../../constants/navigation";
import { useTodoContext } from "../../context/TodoContext";
import { getSidebarCounts } from "../../utils/task-selectors";

const ModulePlaceholderPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { groups, handleOpenAddTaskModal, handleOpenAddGroupModal } =
    useTodoContext();

  const meta = getPageMeta(location.pathname);
  const Icon = meta.icon;
  const counts = useMemo(() => getSidebarCounts(groups), [groups]);

  return (
    <div className="container mx-auto w-full min-w-0 p-4 sm:p-6">
      <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
            <Icon className="w-6 h-6" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="m-0 text-xl font-bold text-slate-900">
                {meta.title}
              </h2>
              {meta.phase && (
                <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                  Scheduled for {meta.phase}
                </span>
              )}
            </div>
            <p className="m-0 mt-1 text-sm text-slate-500">{meta.subtitle}</p>
          </div>
        </div>

        <p className="m-0 text-sm leading-relaxed text-slate-600">
          {meta.description}
        </p>

        {/* Real Workspace Data Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="m-0 text-xs font-medium text-slate-500">
              Active Groups
            </p>
            <p className="m-0 mt-1 text-xl font-bold text-slate-900">
              {counts.groups}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="m-0 text-xs font-medium text-slate-500">
              Total Tasks
            </p>
            <p className="m-0 mt-1 text-xl font-bold text-slate-900">
              {counts.allTasks}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 col-span-2 sm:col-span-1">
            <p className="m-0 text-xs font-medium text-slate-500">Completed</p>
            <p className="m-0 mt-1 text-xl font-bold text-slate-900">
              {counts.completed}
            </p>
          </div>
        </div>

        {/* Real Working Actions */}
        <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-100">
          <Button
            type="button"
            variant="add"
            onClick={() => navigate(APP_ROUTES.HOME)}
          >
            <LayoutGrid className="w-4 h-4" />
            Open All Groups
          </Button>
          <Button
            type="button"
            variant="edit"
            onClick={() => handleOpenAddTaskModal()}
          >
            <Plus className="w-4 h-4" />
            Add Task
          </Button>
          <Button
            type="button"
            variant="menu"
            onClick={handleOpenAddGroupModal}
          >
            <FolderPlus className="w-4 h-4" />
            Add Group
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ModulePlaceholderPage;
