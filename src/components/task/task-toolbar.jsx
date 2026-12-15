import { ArrowUpDown, Filter, RotateCcw } from "lucide-react";

import { useTranslation } from "../../context/TodoContext";

const TaskToolbar = ({
  sortBy = "default",
  onSortChange,
  priorityFilter = "all",
  onPriorityFilterChange,
  tagFilter = "all",
  onTagFilterChange,
  tags = [],
  totalCount = 0,
  filteredCount = 0,
  onResetFilters,
}) => {
  const t = useTranslation();
  const hasActiveFilter = priorityFilter !== "all" || tagFilter !== "all";

  const sortOptions = [
    { value: "default", label: t("sortPinnedFirst") },
    { value: "priority_desc", label: t("sortPriorityDesc") },
    { value: "due_date_asc", label: t("sortDueDateAsc") },
    { value: "title_asc", label: t("sortTitleAsc") },
    { value: "group", label: t("sortGroup") },
  ];

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 flex flex-wrap items-center justify-between gap-3">
      <div className="text-xs font-medium text-slate-500">
        {filteredCount !== totalCount
          ? t("showingTasksOfSummary", {
              filtered: filteredCount,
              total: totalCount,
            })
          : t("showingTasksSummary", { filtered: filteredCount })}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="inline-flex items-center gap-1.5">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <select
            aria-label={t("priority")}
            value={priorityFilter}
            onChange={(e) => onPriorityFilterChange?.(e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 outline-none cursor-pointer"
          >
            <option value="all">{t("allPriorities")}</option>
            <option value="high">{t("priorityHigh")}</option>
            <option value="medium">{t("priorityMedium")}</option>
            <option value="low">{t("priorityLow")}</option>
            <option value="none">{t("priorityNone")}</option>
          </select>
        </div>

        <select
          aria-label={t("tags")}
          value={tagFilter}
          onChange={(e) => onTagFilterChange?.(e.target.value)}
          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 outline-none cursor-pointer"
        >
          <option value="all">{t("allTags")}</option>
          {tags.map((tag) => (
            <option key={tag.id} value={tag.id}>
              #{tag.name}
            </option>
          ))}
        </select>

        <div className="inline-flex items-center gap-1.5">
          <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
          <select
            aria-label={t("sortByLabel")}
            value={sortBy}
            onChange={(e) => onSortChange?.(e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 outline-none cursor-pointer"
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {t("sortLabel", { label: option.label })}
              </option>
            ))}
          </select>
        </div>

        {hasActiveFilter && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            {t("reset")}
          </button>
        )}
      </div>
    </div>
  );
};

export default TaskToolbar;
