import { useMemo, useState } from "react";
import {
  Bookmark,
  Edit3,
  Pin,
  Plus,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";

import { Button } from "../../components";
import SmartTaskRow from "../../components/task/smart-task-row";
import { useTodoContext } from "../../context/TodoContext";
import {
  DEFAULT_TASK_FILTERS,
  filterTasks,
  flattenTasks,
  sortTasks,
} from "../../utils/task-selectors";

const FiltersPage = () => {
  const {
    groups,
    tags,
    t,
    isMutating,
    isActionPending,
    customFilters,
    handleSaveCustomFilter,
    handleDeleteCustomFilter,
    handleOpenEditTaskModal,
    handleDeleteTask,
    handleChangeStatus,
    handleToggleTaskComplete,
    handleToggleTaskPin,
    handleToggleSubtask,
    selectGroup,
  } = useTodoContext();

  const priorities = [
    { value: "high", label: t("priorityHigh") },
    { value: "medium", label: t("priorityMedium") },
    { value: "low", label: t("priorityLow") },
    { value: "none", label: t("priorityNone") },
  ];

  const dueOptions = [
    { value: "all", label: t("anyDueDate") },
    { value: "overdue", label: t("overdueTag") },
    { value: "today", label: t("today") },
    { value: "tomorrow", label: t("tomorrow") },
    { value: "next7days", label: t("dueNext7Days") },
    { value: "no_date", label: t("dueNoDate") },
  ];

  const completionOptions = [
    { value: "all", label: t("statusAll") },
    { value: "active", label: t("statusIncomplete") },
    { value: "completed", label: t("statusCompleted") },
  ];

  const [conditions, setConditions] = useState(DEFAULT_TASK_FILTERS);
  const [sortBy, setSortBy] = useState("default");
  const [activeFilterId, setActiveFilterId] = useState(null);
  const [filterName, setFilterName] = useState("");
  const [editingFilterId, setEditingFilterId] = useState(null);

  const isSavingFilter = editingFilterId
    ? isActionPending?.(`filter:update:${editingFilterId}`)
    : isActionPending?.("filter:create");

  const allTasks = useMemo(() => flattenTasks(groups), [groups]);

  const matchingTasks = useMemo(() => {
    const filtered = filterTasks(allTasks, conditions, tags);
    return sortTasks(filtered, sortBy);
  }, [allTasks, conditions, tags, sortBy]);

  const toggleArrayValue = (key, value) => {
    setActiveFilterId(null);
    setConditions((prev) => {
      const current = prev[key] || [];
      const exists = current.some((item) => String(item) === String(value));
      return {
        ...prev,
        [key]: exists
          ? current.filter((item) => String(item) !== String(value))
          : [...current, value],
      };
    });
  };

  const handleResetConditions = () => {
    setConditions(DEFAULT_TASK_FILTERS);
    setSortBy("default");
    setActiveFilterId(null);
    setEditingFilterId(null);
    setFilterName("");
  };

  const handleSubmitCustomFilter = async (event) => {
    event.preventDefault();
    const saved = await handleSaveCustomFilter({
      id: editingFilterId,
      name: filterName,
      conditions,
    });
    if (saved) {
      setActiveFilterId(saved.id);
      setEditingFilterId(null);
      setFilterName("");
    }
  };

  const handleApplyCustomFilter = (filterItem) => {
    setConditions({
      ...DEFAULT_TASK_FILTERS,
      ...filterItem.conditions,
    });
    setActiveFilterId(filterItem.id);
    setEditingFilterId(null);
    setFilterName("");
  };

  const handleStartEditCustomFilter = (filterItem) => {
    setConditions({
      ...DEFAULT_TASK_FILTERS,
      ...filterItem.conditions,
    });
    setEditingFilterId(filterItem.id);
    setFilterName(filterItem.name);
    setActiveFilterId(filterItem.id);
  };

  const handleRemoveCustomFilter = (filterId) => {
    handleDeleteCustomFilter(filterId);
    if (String(activeFilterId) === String(filterId)) {
      setActiveFilterId(null);
    }
    if (String(editingFilterId) === String(filterId)) {
      setEditingFilterId(null);
      setFilterName("");
    }
  };

  return (
    <div className="container mx-auto w-full min-w-0 p-3 sm:p-4 lg:p-6 space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-blue-600" />
              <h2 className="m-0 text-base font-bold text-slate-900">
                {t("customFiltersTitle", { count: customFilters.length })}
              </h2>
            </div>
          </div>

          <form
            onSubmit={handleSubmitCustomFilter}
            className="space-y-2.5 border-b border-slate-100 pb-4"
          >
            <label
              htmlFor="custom-filter-name"
              className="block text-xs font-semibold text-slate-600"
            >
              {editingFilterId
                ? t("updateCustomFilter")
                : t("saveAsCustomFilter")}
            </label>
            <div className="flex items-center gap-2">
              <input
                id="custom-filter-name"
                type="text"
                value={filterName}
                onChange={(e) => setFilterName(e.target.value)}
                placeholder={t("filterNamePlaceholder")}
                className="flex-1 min-w-0 rounded-lg border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-blue-600"
              />
              <Button
                type="submit"
                variant="save"
                disabled={isSavingFilter}
                className="px-3! py-1.5!"
              >
                {editingFilterId ? (
                  <>
                    <Save className="w-3.5 h-3.5" />
                    {t("update")}
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" />
                    {t("save")}
                  </>
                )}
              </Button>
            </div>
            {editingFilterId && (
              <button
                type="button"
                onClick={() => {
                  setEditingFilterId(null);
                  setFilterName("");
                }}
                className="text-xs text-slate-500 hover:text-slate-700 bg-transparent border-0 p-0 cursor-pointer"
              >
                {t("cancelEditing")}
              </button>
            )}
          </form>

          {customFilters.length === 0 ? (
            <p className="m-0 text-xs text-slate-400 py-4 text-center border border-dashed border-slate-200 rounded-lg">
              {t("noCustomFiltersYet")}
            </p>
          ) : (
            <div className="space-y-2">
              {customFilters.map((filterItem) => {
                const isActive =
                  String(activeFilterId) === String(filterItem.id);
                const isFilterBusy = isMutating?.(`filter:${filterItem.id}`) ?? false;
                const matchCount = filterTasks(
                  allTasks,
                  filterItem.conditions,
                  tags,
                ).length;

                return (
                  <div
                    key={filterItem.id}
                    data-mutating={isFilterBusy ? "true" : undefined}
                    aria-busy={isFilterBusy || undefined}
                    className={`flex items-center justify-between gap-2 rounded-lg border p-2.5 transition-colors ${
                      isActive
                        ? "border-blue-500 bg-blue-50"
                        : "border-slate-200 bg-slate-50 hover:bg-slate-100"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleApplyCustomFilter(filterItem)}
                      className="flex-1 min-w-0 text-left bg-transparent border-0 p-0 cursor-pointer"
                    >
                      <p className="m-0 truncate text-sm font-semibold text-slate-800">
                        {filterItem.name}
                      </p>
                      <p className="m-0 text-[11px] text-slate-500">
                        {t("matchingTasksCount", { count: matchCount })}
                      </p>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleStartEditCustomFilter(filterItem)}
                        aria-label={`${t("edit")} ${filterItem.name}`}
                        title={t("edit")}
                        className="p-1.5 rounded-md text-slate-500 hover:text-blue-600 hover:bg-white bg-transparent border-0 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={isFilterBusy}
                        onClick={() => handleRemoveCustomFilter(filterItem.id)}
                        aria-label={`${t("delete")} ${filterItem.name}`}
                        title={t("delete")}
                        className="p-1.5 rounded-md text-slate-500 hover:text-red-600 hover:bg-white bg-transparent border-0 cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="lg:col-span-8 space-y-4 min-w-0">
          <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-blue-600" />
                <h2 className="m-0 text-base font-bold text-slate-900">
                  {t("filterConditionsTitle")}
                </h2>
              </div>

              <Button
                type="button"
                variant="menu"
                onClick={handleResetConditions}
                className="text-xs px-3! py-1.5!"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {t("resetConditions")}
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {t("keywordLabel")}
                </label>
                <input
                  type="text"
                  value={conditions.keyword}
                  onChange={(e) => {
                    setActiveFilterId(null);
                    setConditions((prev) => ({
                      ...prev,
                      keyword: e.target.value,
                    }));
                  }}
                  placeholder={t("keywordPlaceholder")}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {t("statusAll")}
                </label>
                <select
                  aria-label={t("statusAll")}
                  value={conditions.completion}
                  onChange={(e) => {
                    setActiveFilterId(null);
                    setConditions((prev) => ({
                      ...prev,
                      completion: e.target.value,
                    }));
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs outline-none cursor-pointer"
                >
                  {completionOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {t("dueDateFilterLabel")}
                </label>
                <select
                  aria-label={t("dueDateFilterLabel")}
                  value={conditions.dueFilter}
                  onChange={(e) => {
                    setActiveFilterId(null);
                    setConditions((prev) => ({
                      ...prev,
                      dueFilter: e.target.value,
                    }));
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs outline-none cursor-pointer"
                >
                  {dueOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {t("sortByLabel")}
                </label>
                <select
                  aria-label={t("sortByLabel")}
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs outline-none cursor-pointer"
                >
                  <option value="default">{t("sortPinnedFirst")}</option>
                  <option value="priority_desc">{t("sortPriorityDesc")}</option>
                  <option value="due_date_asc">{t("sortDueDateAsc")}</option>
                  <option value="title_asc">{t("sortTitleAsc")}</option>
                  <option value="group">{t("sortGroup")}</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-slate-600">
                {t("prioritiesLabel")}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {priorities.map((p) => {
                  const selected = conditions.priorities.includes(p.value);
                  return (
                    <button
                      key={p.value}
                      type="button"
                      onClick={() => toggleArrayValue("priorities", p.value)}
                      className={`rounded-full px-3 py-1 text-xs font-medium border cursor-pointer transition-colors ${
                        selected
                          ? "border-blue-600 bg-blue-600 text-white"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    setActiveFilterId(null);
                    setConditions((prev) => ({
                      ...prev,
                      pinnedOnly: !prev.pinnedOnly,
                    }));
                  }}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium border cursor-pointer transition-colors ${
                    conditions.pinnedOnly
                      ? "border-amber-500 bg-amber-500 text-white"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <Pin className="w-3 h-3" />
                  {t("pinnedOnly")}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-slate-600">
                {t("groupsLabel")}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {groups.map((group) => {
                  const selected = conditions.groupIds.some(
                    (id) => String(id) === String(group.id),
                  );
                  return (
                    <button
                      key={group.id}
                      type="button"
                      onClick={() => toggleArrayValue("groupIds", group.id)}
                      className={`rounded-full px-3 py-1 text-xs font-medium border cursor-pointer transition-colors ${
                        selected
                          ? "border-slate-900 bg-slate-900 text-white"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {group.title}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-slate-600">
                {t("tagsLabel")}
              </span>
              {tags.length === 0 ? (
                <p className="m-0 text-xs text-slate-400">
                  {t("noTagsCreatedYet")}
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {tags.map((tag) => {
                    const selected = conditions.tagIds.some(
                      (id) => String(id) === String(tag.id),
                    );
                    return (
                      <button
                        key={tag.id}
                        type="button"
                        onClick={() => toggleArrayValue("tagIds", tag.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border cursor-pointer transition-colors ${
                          selected
                            ? "border-slate-900 bg-slate-900 text-white"
                            : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: tag.color }}
                        />
                        {tag.name}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="m-0 text-sm font-bold uppercase tracking-wider text-slate-500">
              {t("matchingTasksHeading", { count: matchingTasks.length })}
            </h3>

            {matchingTasks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
                <p className="m-0 text-sm text-slate-500">
                  {t("noTasksMatchConditions")}
                </p>
              </div>
            ) : (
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
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default FiltersPage;
