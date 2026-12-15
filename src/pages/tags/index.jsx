import { useMemo, useState } from "react";
import { Edit3, Plus, Save, Tag as TagIcon, Trash2 } from "lucide-react";

import { Button } from "../../components";
import SmartTaskRow from "../../components/task/smart-task-row";
import { useTodoContext } from "../../context/TodoContext";
import { TAG_COLORS } from "../../schema";
import { filterTasks, flattenTasks, sortTasks } from "../../utils/task-selectors";

const TagsPage = () => {
  const {
    groups,
    tags,
    t,
    isMutating,
    isActionPending,
    handleAddTag,
    handleUpdateTag,
    handleDeleteTag,
    handleOpenAddTaskModal,
    handleOpenEditTaskModal,
    handleDeleteTask,
    handleChangeStatus,
    handleToggleTaskComplete,
    handleToggleTaskPin,
    handleToggleSubtask,
    selectGroup,
  } = useTodoContext();

  const [tagName, setTagName] = useState("");
  const [tagColor, setTagColor] = useState(TAG_COLORS[0]);
  const [editingTagId, setEditingTagId] = useState(null);
  const [selectedTagId, setSelectedTagId] = useState(null);

  const allTasks = useMemo(() => flattenTasks(groups), [groups]);

  const activeSelectedTag = useMemo(
    () => tags.find((tag) => String(tag.id) === String(selectedTagId)) || null,
    [tags, selectedTagId],
  );

  const taskCountByTag = useMemo(() => {
    const counts = new Map();
    for (const task of allTasks) {
      for (const tid of task.tagIds || []) {
        const key = String(tid);
        counts.set(key, (counts.get(key) || 0) + 1);
      }
    }
    return counts;
  }, [allTasks]);

  const displayedTasks = useMemo(() => {
    const base = activeSelectedTag
      ? filterTasks(allTasks, { tagIds: [activeSelectedTag.id] }, tags)
      : allTasks.filter((task) => (task.tagIds || []).length > 0);
    return sortTasks(base, "default");
  }, [allTasks, activeSelectedTag, tags]);

  const handleSubmitTagForm = async (event) => {
    event.preventDefault();
    if (editingTagId != null) {
      const updated = await handleUpdateTag({
        id: editingTagId,
        name: tagName,
        color: tagColor,
      });
      if (updated) {
        setEditingTagId(null);
        setTagName("");
        setTagColor(TAG_COLORS[0]);
      }
      return;
    }

    const created = await handleAddTag({ name: tagName, color: tagColor });
    if (created) {
      setTagName("");
      setTagColor(TAG_COLORS[0]);
      setSelectedTagId(created.id);
    }
  };

  const handleStartEdit = (tag) => {
    setEditingTagId(tag.id);
    setTagName(tag.name);
    setTagColor(tag.color);
  };

  const handleCancelEdit = () => {
    setEditingTagId(null);
    setTagName("");
    setTagColor(TAG_COLORS[0]);
  };

  const handleRemoveTag = async (tagId) => {
    const deleted = await handleDeleteTag(tagId);
    if (!deleted) return;
    if (String(selectedTagId) === String(tagId)) {
      setSelectedTagId(null);
    }
    if (String(editingTagId) === String(tagId)) {
      handleCancelEdit();
    }
  };

  const isSubmittingTag =
    editingTagId != null
      ? isActionPending?.(`tag:update:${editingTagId}`)
      : isActionPending?.("tag:add");

  return (
    <div className="container mx-auto w-full min-w-0 p-3 sm:p-4 lg:p-6 space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-4 space-y-4">
          <div className="flex items-center gap-2">
            <TagIcon className="w-4 h-4 text-blue-600" />
            <h2 className="m-0 text-base font-bold text-slate-900">
              {t("manageTagsTitle", { count: tags.length })}
            </h2>
          </div>

          <form
            onSubmit={handleSubmitTagForm}
            className="space-y-3 border-b border-slate-100 pb-4"
          >
            <div>
              <label
                htmlFor="tag-name-input"
                className="block text-xs font-semibold text-slate-600 mb-1"
              >
                {editingTagId != null
                  ? t("editTagNameLabel")
                  : t("newTagNameLabel")}
              </label>
              <input
                id="tag-name-input"
                type="text"
                value={tagName}
                onChange={(e) => setTagName(e.target.value)}
                placeholder={t("enterTagNamePlaceholder")}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-600"
              />
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-slate-600">
                {t("tagColorLabel")}
              </span>
              <div className="flex items-center gap-2 flex-wrap">
                {TAG_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setTagColor(color)}
                    aria-label={t("selectColorAria", { color })}
                    style={{ backgroundColor: color }}
                    className={`w-6 h-6 rounded-full border-2 cursor-pointer transition-transform ${
                      tagColor === color
                        ? "border-slate-900 scale-110"
                        : "border-white shadow-xs"
                    }`}
                  />
                ))}
                <input
                  type="color"
                  aria-label={t("tagColorLabel")}
                  value={tagColor}
                  onChange={(e) => setTagColor(e.target.value)}
                  className="w-7 h-7 p-0 border border-slate-200 rounded cursor-pointer bg-transparent"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="submit"
                variant="save"
                disabled={isSubmittingTag}
                className="flex-1"
              >
                {editingTagId != null ? (
                  <>
                    <Save className="w-4 h-4" />
                    {t("saveTag")}
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    {t("addTag")}
                  </>
                )}
              </Button>
              {editingTagId != null && (
                <Button
                  type="button"
                  variant="cancel"
                  onClick={handleCancelEdit}
                >
                  {t("cancel")}
                </Button>
              )}
            </div>
          </form>

          {tags.length === 0 ? (
            <p className="m-0 text-xs text-slate-400 py-4 text-center border border-dashed border-slate-200 rounded-lg">
              {t("noTagsEmpty")}
            </p>
          ) : (
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setSelectedTagId(null)}
                className={`w-full flex items-center justify-between rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                  activeSelectedTag === null
                    ? "border-blue-500 bg-blue-50 text-blue-700"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
              >
                <span>{t("allTaggedTasks")}</span>
                <span>
                  {allTasks.filter((task) => (task.tagIds || []).length > 0).length}
                </span>
              </button>

              {tags.map((tag) => {
                const isSelected =
                  activeSelectedTag &&
                  String(activeSelectedTag.id) === String(tag.id);
                const count = taskCountByTag.get(String(tag.id)) || 0;
                const isTagBusy = isMutating?.(`tag:${tag.id}`) ?? false;

                return (
                  <div
                    key={tag.id}
                    data-mutating={isTagBusy ? "true" : undefined}
                    aria-busy={isTagBusy || undefined}
                    className={`flex items-center justify-between gap-2 rounded-lg border p-2.5 transition-colors ${
                      isSelected
                        ? "border-blue-500 bg-blue-50"
                        : "border-slate-200 bg-slate-50 hover:bg-slate-100"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedTagId(tag.id)}
                      className="flex items-center gap-2.5 min-w-0 flex-1 text-left bg-transparent border-0 p-0 cursor-pointer"
                    >
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: tag.color }}
                      />
                      <span className="truncate text-sm font-semibold text-slate-800">
                        {tag.name}
                      </span>
                      <span className="ml-auto rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-500 border border-slate-200">
                        {count}
                      </span>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={isTagBusy}
                        onClick={() => handleStartEdit(tag)}
                        aria-label={`Edit tag ${tag.name}`}
                        title={t("edit")}
                        className="p-1.5 rounded-md text-slate-500 hover:text-blue-600 hover:bg-white bg-transparent border-0 cursor-pointer disabled:opacity-50"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={isTagBusy}
                        onClick={() => handleRemoveTag(tag.id)}
                        aria-label={`Delete tag ${tag.name}`}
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
          <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              {activeSelectedTag && (
                <span
                  className="w-3.5 h-3.5 rounded-full shrink-0"
                  style={{ backgroundColor: activeSelectedTag.color }}
                />
              )}
              <div>
                <h2 className="m-0 text-base sm:text-lg font-bold text-slate-900">
                  {activeSelectedTag
                    ? `#${activeSelectedTag.name} (${displayedTasks.length})`
                    : `${t("allTaggedTasks")} (${displayedTasks.length})`}
                </h2>
                <p className="m-0 mt-0.5 text-xs text-slate-500">
                  {t("tagPageHint")}
                </p>
              </div>
            </div>

            <Button
              type="button"
              variant="add"
              onClick={() =>
                handleOpenAddTaskModal(
                  activeSelectedTag
                    ? { tagIds: [activeSelectedTag.id] }
                    : undefined,
                )
              }
            >
              <Plus className="w-4 h-4" />
              {t("addTask")}
            </Button>
          </div>

          {displayedTasks.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-3">
              <p className="m-0 text-sm text-slate-500">
                {activeSelectedTag
                  ? t("noTasksInTag", { name: activeSelectedTag.name })
                  : t("noTaggedTasksYet")}
              </p>
              <Button
                type="button"
                variant="add"
                onClick={() =>
                  handleOpenAddTaskModal(
                    activeSelectedTag
                      ? { tagIds: [activeSelectedTag.id] }
                      : undefined,
                  )
                }
              >
                <Plus className="w-4 h-4" />
                {t("addTask")}
              </Button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {displayedTasks.map((task) => (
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
        </section>
      </div>
    </div>
  );
};

export default TagsPage;
