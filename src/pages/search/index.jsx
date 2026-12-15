import { useMemo } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Folder, SearchX, X } from "lucide-react";

import { Button, GroupItem, TaskItem } from "../../components";
import { APP_ROUTES } from "../../constants/navigation";
import { useTodoContext } from "../../context/TodoContext";
import { searchGroupsAndTasks } from "../../utils/task-selectors";

const SearchPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const {
    groups,
    handleChangeStatus,
    handleOpenAddTaskModal,
    handleOpenEditGroupModal,
    handleDeleteGroup,
    handleDeleteTask,
    handleOpenEditTaskModal,
    selectGroup,
  } = useTodoContext();

  const keyword = (searchParams.get("q") || "").trim();

  const { matchingGroups, matchingTasks } = useMemo(
    () => searchGroupsAndTasks(groups, keyword),
    [groups, keyword],
  );

  const hasResults = matchingGroups.length > 0 || matchingTasks.length > 0;

  const handleClearKeyword = () => {
    setSearchParams({}, { replace: true });
  };

  const handleGoBack = () => {
    const previousRoute = location.state?.from;
    if (previousRoute && !previousRoute.startsWith(APP_ROUTES.SEARCH)) {
      navigate(previousRoute);
      return;
    }
    navigate(APP_ROUTES.HOME);
  };

  return (
    <div className="container mx-auto w-full min-w-0 p-3 sm:p-4 lg:p-6 space-y-6">
      {/* Search Toolbar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="min-w-0">
          <h2 className="m-0 text-lg font-bold text-slate-900">
            Search Results
          </h2>
          {keyword ? (
            <p className="m-0 mt-1 text-sm text-slate-500">
              Keyword:{" "}
              <span className="font-semibold text-slate-800">"{keyword}"</span>{" "}
              · {matchingGroups.length} groups · {matchingTasks.length} tasks
            </p>
          ) : (
            <p className="m-0 mt-1 text-sm text-slate-500">
              Use the search bar in the header to search by group name or task
              title.
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {keyword && (
            <Button
              type="button"
              variant="cancel"
              onClick={handleClearKeyword}
              className="text-xs"
            >
              <X className="w-3.5 h-3.5" />
              Clear Keyword
            </Button>
          )}
          <Button
            type="button"
            variant="menu"
            onClick={handleGoBack}
            className="text-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </Button>
        </div>
      </div>

      {/* Empty Keyword State */}
      {!keyword && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center space-y-3">
          <p className="m-0 text-sm text-slate-600">
            No search keyword entered yet.
          </p>
          <div>
            <Button
              type="button"
              variant="add"
              onClick={() => navigate(APP_ROUTES.HOME)}
            >
              Return to All Groups
            </Button>
          </div>
        </div>
      )}

      {/* Not Found State */}
      {keyword && !hasResults && (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center flex flex-col items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <SearchX className="w-6 h-6" />
          </span>
          <div>
            <p className="m-0 text-base font-semibold text-slate-800">
              No matching groups or tasks found
            </p>
            <p className="m-0 mt-1 text-sm text-slate-500">
              No results matched "{keyword}". Try a different keyword or return
              to All Groups.
            </p>
          </div>
          <div className="flex items-center gap-2 pt-1">
            <Button
              type="button"
              variant="cancel"
              onClick={handleClearKeyword}
            >
              Clear Keyword
            </Button>
            <Button type="button" variant="add" onClick={handleGoBack}>
              Back
            </Button>
          </div>
        </div>
      )}

      {/* Matching Groups (Preserves exact GroupItem & TaskItem UI) */}
      {keyword && matchingGroups.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="m-0 text-sm font-bold uppercase tracking-wider text-slate-500">
              Matching Groups ({matchingGroups.length})
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5 items-stretch">
            {matchingGroups.map((group) => (
              <GroupItem
                key={group.id}
                group={group}
                allGroups={groups}
                onStatusChange={handleChangeStatus}
                onAddTask={handleOpenAddTaskModal}
                onEditGroup={handleOpenEditGroupModal}
                onDeleteGroup={handleDeleteGroup}
                onDeleteTask={handleDeleteTask}
                onEditTask={handleOpenEditTaskModal}
              />
            ))}
          </div>
        </section>
      )}

      {/* Matching Tasks (Uses exact TaskItem UI) */}
      {keyword && matchingTasks.length > 0 && (
        <section className="space-y-3">
          <h3 className="m-0 text-sm font-bold uppercase tracking-wider text-slate-500">
            Matching Tasks ({matchingTasks.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 items-start">
            {matchingTasks.map((task) => (
              <div
                key={task.id}
                className="bg-[#f8fafc] border border-[#e2e8f0] rounded-xl p-3 flex flex-col gap-2.5 min-w-0"
              >
                <div className="flex items-center justify-between gap-2 px-0.5">
                  <button
                    type="button"
                    onClick={() => selectGroup(task.groupId)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 bg-transparent border-0 p-0 cursor-pointer truncate"
                    title={`Open group ${task.groupTitle}`}
                  >
                    <Folder className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                    <span className="truncate">{task.groupTitle}</span>
                  </button>
                </div>

                <TaskItem
                  task={task}
                  allGroups={groups}
                  onStatusChange={handleChangeStatus}
                  onDeleteTask={handleDeleteTask}
                  onEditTask={handleOpenEditTaskModal}
                />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default SearchPage;
