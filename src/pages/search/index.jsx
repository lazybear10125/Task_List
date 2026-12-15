import { useMemo, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, SearchX, SlidersHorizontal, X } from "lucide-react";

import { Button, GroupItem } from "../../components";
import SmartTaskRow from "../../components/task/smart-task-row";
import { APP_ROUTES } from "../../constants/navigation";
import { useTodoContext } from "../../context/TodoContext";
import {
  filterTasks,
  searchGroupsAndTasks,
  sortTasks,
} from "../../utils/task-selectors";

const SearchPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const {
    groups,
    tags,
    t,
    handleChangeStatus,
    handleOpenAddTaskModal,
    handleOpenEditGroupModal,
    handleDeleteGroup,
    handleDeleteTask,
    handleOpenEditTaskModal,
    handleToggleTaskComplete,
    handleToggleTaskPin,
    handleToggleSubtask,
    selectGroup,
  } = useTodoContext();

  const [priorityFilter, setPriorityFilter] = useState("all");
  const [completionFilter, setCompletionFilter] = useState("all");
  const [tagFilter, setTagFilter] = useState("all");

  const keyword = (searchParams.get("q") || "").trim();

  const { matchingGroups, matchingTasks: rawMatchingTasks } = useMemo(
    () => searchGroupsAndTasks(groups, keyword, tags),
    [groups, keyword, tags],
  );

  const matchingTasks = useMemo(() => {
    const filtered = filterTasks(
      rawMatchingTasks,
      {
        priorities: priorityFilter === "all" ? [] : [priorityFilter],
        completion: completionFilter,
        tagIds: tagFilter === "all" ? [] : [tagFilter],
      },
      tags,
    );
    return sortTasks(filtered, "default");
  }, [rawMatchingTasks, priorityFilter, completionFilter, tagFilter, tags]);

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
    <div className="container mx-auto w-full min-w-0 p-3 sm:p-4 lg:p-6 space-y-5">
      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="min-w-0">
            <h2 className="m-0 text-lg font-bold text-slate-900">
              {t("searchResultsTitle")}
            </h2>
            {keyword ? (
              <p className="m-0 mt-1 text-sm text-slate-500">
                {t("searchKeywordMeta", {
                  keyword,
                  groups: matchingGroups.length,
                  tasks: matchingTasks.length,
                })}
              </p>
            ) : (
              <p className="m-0 mt-1 text-sm text-slate-500">
                {t("searchEmptyHint")}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <Button
              type="button"
              variant="edit"
              onClick={() => navigate(APP_ROUTES.FILTERS)}
              className="text-xs"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              {t("advancedFilters")}
            </Button>
            {keyword && (
              <Button
                type="button"
                variant="cancel"
                onClick={handleClearKeyword}
                className="text-xs"
              >
                <X className="w-3.5 h-3.5" />
                {t("clearKeyword")}
              </Button>
            )}
            <Button
              type="button"
              variant="menu"
              onClick={handleGoBack}
              className="text-xs"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {t("back")}
            </Button>
          </div>
        </div>

        {keyword && (
          <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-slate-100">
            <select
              aria-label={t("allPriorities")}
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 outline-none cursor-pointer"
            >
              <option value="all">{t("allPriorities")}</option>
              <option value="high">{t("priorityHigh")}</option>
              <option value="medium">{t("priorityMedium")}</option>
              <option value="low">{t("priorityLow")}</option>
              <option value="none">{t("priorityNone")}</option>
            </select>

            <select
              aria-label={t("allStatuses")}
              value={completionFilter}
              onChange={(e) => setCompletionFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 outline-none cursor-pointer"
            >
              <option value="all">{t("allStatuses")}</option>
              <option value="active">{t("statusIncomplete")}</option>
              <option value="completed">{t("statusCompleted")}</option>
            </select>

            <select
              aria-label={t("allTags")}
              value={tagFilter}
              onChange={(e) => setTagFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 outline-none cursor-pointer"
            >
              <option value="all">{t("allTags")}</option>
              {tags.map((tag) => (
                <option key={tag.id} value={tag.id}>
                  #{tag.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {!keyword && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center space-y-3">
          <p className="m-0 text-sm text-slate-600">{t("noKeywordEntered")}</p>
          <div>
            <Button
              type="button"
              variant="add"
              onClick={() => navigate(APP_ROUTES.HOME)}
            >
              {t("returnToAllGroups")}
            </Button>
          </div>
        </div>
      )}

      {keyword && !hasResults && (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center flex flex-col items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <SearchX className="w-6 h-6" />
          </span>
          <div>
            <p className="m-0 text-base font-semibold text-slate-800">
              {t("noMatchingTitle")}
            </p>
            <p className="m-0 mt-1 text-sm text-slate-500">
              {t("noMatchingDesc", { keyword })}
            </p>
          </div>
          <div className="flex items-center gap-2 pt-1">
            <Button
              type="button"
              variant="cancel"
              onClick={handleClearKeyword}
            >
              {t("clearKeyword")}
            </Button>
            <Button type="button" variant="add" onClick={handleGoBack}>
              {t("back")}
            </Button>
          </div>
        </div>
      )}

      {keyword && matchingGroups.length > 0 && (
        <section className="space-y-3">
          <h3 className="m-0 text-sm font-bold uppercase tracking-wider text-slate-500">
            {t("matchingGroupsHeading", { count: matchingGroups.length })}
          </h3>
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

      {keyword && matchingTasks.length > 0 && (
        <section className="space-y-3">
          <h3 className="m-0 text-sm font-bold uppercase tracking-wider text-slate-500">
            {t("matchingTasksHeading", { count: matchingTasks.length })}
          </h3>
          <div className="space-y-2.5">
            {matchingTasks.map((task) => (
              <SmartTaskRow
                key={task.id}
                task={task}
                allGroups={groups}
                tags={tags}
                onToggleComplete={handleToggleTaskComplete}
                onTogglePin={handleToggleTaskPin}
                onToggleSubtask={handleToggleSubtask}
                onStatusChange={handleChangeStatus}
                onEditTask={handleOpenEditTaskModal}
                onDeleteTask={handleDeleteTask}
                onSelectGroup={selectGroup}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default SearchPage;
