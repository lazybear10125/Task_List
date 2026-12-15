import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CheckSquare,
  Flag,
  Inbox,
  Pin,
  Plus,
  Square,
  Tag as TagIcon,
  Trash2,
} from "lucide-react";

import {
  useOptionalTodoContext,
  useTranslation,
} from "../../../context/TodoContext";
import { createTaskSchema, TAG_COLORS } from "../../../schema";
import { toLocalDateKey } from "../../../utils/date-utils";
import Button from "../../button/button";

const getFieldBorderClass = (hasError) =>
  hasError
    ? "border-[#ef4444] focus:border-[#ef4444]"
    : "border-[#cbd5e1] focus:border-[#2563eb]";

const TaskForm = ({
  groups = [],
  tags = [],
  defaultStatus,
  defaultValuesOverride = null,
  taskToEdit = null,
  onCreateTag,
  onClose,
  onSaveTask,
}) => {
  const t = useTranslation();
  const todoCtx = useOptionalTodoContext();
  const isEditMode = Boolean(taskToEdit);
  const isSaving =
    (isEditMode
      ? todoCtx?.isActionPending?.(`todo:updateTask:${taskToEdit.id}`)
      : todoCtx?.isActionPending?.("todo:addTask")) ?? false;
  const isCreatingQuickTag = todoCtx?.isActionPending?.("tag:add") ?? false;

  const priorityOptions = useMemo(
    () => [
      { value: "none", label: t("priorityNone") },
      { value: "low", label: t("priorityLow") },
      { value: "medium", label: t("priorityMedium") },
      { value: "high", label: t("priorityHigh") },
    ],
    [t],
  );

  const initialValues = useMemo(
    () => ({
      title: taskToEdit?.title || "",
      description: taskToEdit?.description || "",
      status: String(
        taskToEdit?.status ??
          defaultValuesOverride?.status ??
          defaultStatus ??
          groups[0]?.id ??
          1,
      ),
      priority:
        taskToEdit?.priority ?? defaultValuesOverride?.priority ?? "none",
      startDate: toLocalDateKey(
        taskToEdit?.startDate ?? defaultValuesOverride?.startDate ?? "",
      ),
      dueDate: toLocalDateKey(
        taskToEdit?.dueDate ?? defaultValuesOverride?.dueDate ?? "",
      ),
      tagIds: Array.isArray(taskToEdit?.tagIds)
        ? taskToEdit.tagIds
        : Array.isArray(defaultValuesOverride?.tagIds)
          ? defaultValuesOverride.tagIds
          : [],
      subtasks: Array.isArray(taskToEdit?.subtasks)
        ? taskToEdit.subtasks
        : [],
      pinned: Boolean(taskToEdit?.pinned ?? defaultValuesOverride?.pinned),
      completed: Boolean(
        taskToEdit?.completed ?? defaultValuesOverride?.completed,
      ),
      inInbox: Boolean(taskToEdit?.inInbox ?? defaultValuesOverride?.inInbox),
      isImportant: Boolean(
        taskToEdit?.isImportant ?? defaultValuesOverride?.isImportant,
      ),
      isUrgent: Boolean(
        taskToEdit?.isUrgent ?? defaultValuesOverride?.isUrgent,
      ),
    }),
    [taskToEdit, defaultValuesOverride, defaultStatus, groups],
  );

  const schema = useMemo(
    () => createTaskSchema(groups, taskToEdit?.id, t),
    [groups, taskToEdit?.id, t],
  );

  const {
    control,
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: initialValues,
  });

  const selectedTagIds = useWatch({ control, name: "tagIds" }) || [];
  const subtasks = useWatch({ control, name: "subtasks" }) || [];

  const [newSubtaskTitle, setNewSubtaskTitle] = useState("");
  const [subtaskError, setSubtaskError] = useState("");
  const [showQuickTag, setShowQuickTag] = useState(false);
  const [quickTagName, setQuickTagName] = useState("");
  const [quickTagColor, setQuickTagColor] = useState(TAG_COLORS[0]);
  const [quickTagError, setQuickTagError] = useState("");

  const handleCancel = () => {
    reset(initialValues);
    onClose?.();
  };

  const handleToggleTag = (tagId) => {
    const exists = selectedTagIds.some((id) => String(id) === String(tagId));
    const nextTagIds = exists
      ? selectedTagIds.filter((id) => String(id) !== String(tagId))
      : [...selectedTagIds, tagId];
    setValue("tagIds", nextTagIds, { shouldDirty: true });
  };

  const handleAddSubtask = () => {
    const trimmed = newSubtaskTitle.trim();
    if (!trimmed) {
      setSubtaskError(t("valSubtaskRequired"));
      return;
    }
    if (trimmed.length > 60) {
      setSubtaskError(t("valSubtaskMax"));
      return;
    }

    const nextSubtasks = [
      ...subtasks,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: trimmed,
        completed: false,
      },
    ];
    setValue("subtasks", nextSubtasks, { shouldDirty: true });
    setNewSubtaskTitle("");
    setSubtaskError("");
  };

  const handleToggleSubtaskItem = (subtaskId) => {
    setValue(
      "subtasks",
      subtasks.map((sub) =>
        String(sub.id) === String(subtaskId)
          ? { ...sub, completed: !sub.completed }
          : sub,
      ),
      { shouldDirty: true },
    );
  };

  const handleRemoveSubtaskItem = (subtaskId) => {
    setValue(
      "subtasks",
      subtasks.filter((sub) => String(sub.id) !== String(subtaskId)),
      { shouldDirty: true },
    );
  };

  const handleQuickCreateTag = async () => {
    if (!onCreateTag) return;
    const trimmed = quickTagName.trim();
    if (!trimmed) {
      setQuickTagError(t("valTagRequiredShort"));
      return;
    }
    if (trimmed.length > 20) {
      setQuickTagError(t("valTagMax"));
      return;
    }
    const created = await onCreateTag(
      { name: trimmed, color: quickTagColor },
      { silent: true },
    );
    if (!created) {
      setQuickTagError(t("valTagQuickInvalid"));
      return;
    }
    setValue("tagIds", [...selectedTagIds, created.id], { shouldDirty: true });
    setQuickTagName("");
    setQuickTagError("");
    setShowQuickTag(false);
  };

  const handleFormSubmit = async (formValues) => {
    if (!onSaveTask) return;

    const taskPayload = {
      title: formValues.title,
      description: formValues.description,
      status: formValues.status,
      priority: formValues.priority || "none",
      startDate: formValues.startDate || "",
      dueDate: formValues.dueDate || "",
      tagIds: formValues.tagIds || [],
      subtasks: formValues.subtasks || [],
      pinned: Boolean(formValues.pinned),
      completed: Boolean(formValues.completed),
      inInbox: Boolean(formValues.inInbox),
      isImportant: Boolean(formValues.isImportant),
      isUrgent: Boolean(formValues.isUrgent),
    };

    await onSaveTask(
      isEditMode
        ? {
            ...taskToEdit,
            ...taskPayload,
          }
        : taskPayload,
    );
  };

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={handleSubmit(handleFormSubmit)}
      autoComplete="off"
    >
      <div className="flex flex-col">
        <label
          htmlFor="task-title"
          className="text-[13px] font-semibold text-[#334155] mb-1.5"
        >
          {t("titleLabel")} <span className="text-[#ef4444]">*</span>
        </label>
        <input
          id="task-title"
          type="text"
          aria-invalid={Boolean(errors.title)}
          className={`border rounded-lg px-3 py-2 text-sm outline-none ${getFieldBorderClass(errors.title)}`}
          placeholder={t("titlePlaceholder")}
          {...register("title")}
          autoComplete="off"
        />
        {errors.title && (
          <p className="m-0 mt-1 text-xs text-[#ef4444]">
            {errors.title.message}
          </p>
        )}
      </div>

      <div className="flex flex-col">
        <label
          htmlFor="task-description"
          className="text-[13px] font-semibold text-[#334155] mb-1.5"
        >
          {t("descriptionLabel")} <span className="text-[#ef4444]">*</span>
        </label>
        <textarea
          id="task-description"
          rows="3"
          aria-invalid={Boolean(errors.description)}
          className={`border rounded-lg px-3 py-2 text-sm outline-none resize-y ${getFieldBorderClass(errors.description)}`}
          placeholder={t("descriptionPlaceholder")}
          {...register("description")}
        />
        {errors.description && (
          <p className="m-0 mt-1 text-xs text-[#ef4444]">
            {errors.description.message}
          </p>
        )}
      </div>

      {/* Group & Priority */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="flex flex-col">
          <label
            htmlFor="task-status"
            className="text-[13px] font-semibold text-[#334155] mb-1.5"
          >
            {t("groupStatusLabel")}
          </label>
          <select
            id="task-status"
            className="border border-[#cbd5e1] rounded-lg px-3 py-2 text-sm outline-none bg-white cursor-pointer"
            {...register("status")}
          >
            {groups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col">
          <label
            htmlFor="task-priority"
            className="text-[13px] font-semibold text-[#334155] mb-1.5 flex items-center gap-1.5"
          >
            <Flag className="w-3.5 h-3.5 text-slate-500" />
            {t("priority")}
          </label>
          <select
            id="task-priority"
            className="border border-[#cbd5e1] rounded-lg px-3 py-2 text-sm outline-none bg-white cursor-pointer"
            {...register("priority")}
          >
            {priorityOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Start Date & Due Date */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="flex flex-col">
          <label
            htmlFor="task-start-date"
            className="text-[13px] font-semibold text-[#334155] mb-1.5"
          >
            {t("startDateLabel")}
          </label>
          <input
            id="task-start-date"
            type="date"
            aria-invalid={Boolean(errors.startDate)}
            className={`border rounded-lg px-3 py-2 text-sm outline-none bg-white ${getFieldBorderClass(errors.startDate)}`}
            {...register("startDate")}
          />
          {errors.startDate && (
            <p className="m-0 mt-1 text-xs text-[#ef4444]">
              {errors.startDate.message}
            </p>
          )}
        </div>

        <div className="flex flex-col">
          <label
            htmlFor="task-due-date"
            className="text-[13px] font-semibold text-[#334155] mb-1.5"
          >
            {t("dueDateLabel")}
          </label>
          <input
            id="task-due-date"
            type="date"
            aria-invalid={Boolean(errors.dueDate)}
            className={`border rounded-lg px-3 py-2 text-sm outline-none bg-white ${getFieldBorderClass(errors.dueDate)}`}
            {...register("dueDate")}
          />
          {errors.dueDate && (
            <p className="m-0 mt-1 text-xs text-[#ef4444]">
              {errors.dueDate.message}
            </p>
          )}
        </div>
      </div>

      {/* Tags */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-semibold text-[#334155] flex items-center gap-1.5">
            <TagIcon className="w-3.5 h-3.5 text-slate-500" />
            {t("tags")}
          </span>
          {onCreateTag && (
            <button
              type="button"
              onClick={() => {
                setShowQuickTag((prev) => !prev);
                setQuickTagError("");
              }}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 bg-transparent border-0 p-0 cursor-pointer"
            >
              {showQuickTag ? t("cancel") : t("newTagLink")}
            </button>
          )}
        </div>

        {showQuickTag && (
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 space-y-2">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={quickTagName}
                onChange={(e) => setQuickTagName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleQuickCreateTag();
                  }
                }}
                placeholder={t("newTagPlaceholder")}
                className="flex-1 min-w-0 border border-slate-300 rounded-md px-2.5 py-1.5 text-xs bg-white outline-none focus:border-blue-600"
              />
              <Button
                type="button"
                variant="add"
                className="px-2.5! py-1.5! text-xs"
                onClick={handleQuickCreateTag}
              >
                {t("add")}
              </Button>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {TAG_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setQuickTagColor(color)}
                  aria-label={t("selectColorAria", { color })}
                  style={{ backgroundColor: color }}
                  className={`w-5 h-5 rounded-full border-2 cursor-pointer ${
                    quickTagColor === color
                      ? "border-slate-900 scale-110"
                      : "border-white"
                  }`}
                />
              ))}
            </div>
            {quickTagError && (
              <p className="m-0 text-xs text-red-500">{quickTagError}</p>
            )}
          </div>
        )}

        {tags.length === 0 ? (
          <p className="m-0 text-xs text-slate-400">{t("noTagsCreatedYet")}</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag) => {
              const isSelected = selectedTagIds.some(
                (id) => String(id) === String(tag.id),
              );
              return (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => handleToggleTag(tag.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium border cursor-pointer transition-colors ${
                    isSelected
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: tag.color }}
                  />
                  <span>{tag.name}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Subtasks */}
      <div className="flex flex-col gap-2">
        <span className="text-[13px] font-semibold text-[#334155]">
          {t("subtasksCount", {
            done: subtasks.filter((s) => s.completed).length,
            total: subtasks.length,
          })}
        </span>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={newSubtaskTitle}
            onChange={(e) => {
              setNewSubtaskTitle(e.target.value);
              if (subtaskError) setSubtaskError("");
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddSubtask();
              }
            }}
            placeholder={t("addSubtaskPlaceholder")}
            aria-label={t("newSubtaskAria")}
            className="flex-1 min-w-0 border border-[#cbd5e1] rounded-lg px-3 py-1.5 text-sm outline-none focus:border-[#2563eb]"
          />
          <Button
            type="button"
            variant="menu"
            className="px-3! py-1.5! text-xs shrink-0"
            onClick={handleAddSubtask}
          >
            <Plus className="w-3.5 h-3.5" />
            {t("add")}
          </Button>
        </div>
        {subtaskError && (
          <p className="m-0 text-xs text-[#ef4444]">{subtaskError}</p>
        )}

        {subtasks.length > 0 && (
          <ul className="m-0 p-0 list-none space-y-1.5 max-h-36 overflow-y-auto">
            {subtasks.map((sub) => (
              <li
                key={sub.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs"
              >
                <button
                  type="button"
                  onClick={() => handleToggleSubtaskItem(sub.id)}
                  className="flex items-center gap-2 min-w-0 flex-1 text-left bg-transparent border-0 p-0 cursor-pointer text-slate-700"
                >
                  {sub.completed ? (
                    <CheckSquare className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  ) : (
                    <Square className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  )}
                  <span
                    className={`truncate ${
                      sub.completed ? "line-through text-slate-400" : ""
                    }`}
                  >
                    {sub.title}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleRemoveSubtaskItem(sub.id)}
                  aria-label={`${t("delete")} ${sub.title}`}
                  className="p-1 text-slate-400 hover:text-red-500 bg-transparent border-0 cursor-pointer shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Options */}
      <div className="flex flex-wrap items-center gap-4 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            className="rounded border-slate-300 text-blue-600 cursor-pointer"
            {...register("pinned")}
          />
          <Pin className="w-3.5 h-3.5 text-amber-500" />
          <span>{t("pinTaskOption")}</span>
        </label>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            className="rounded border-slate-300 text-blue-600 cursor-pointer"
            {...register("inInbox")}
          />
          <Inbox className="w-3.5 h-3.5 text-blue-600" />
          <span>{t("showInInboxOption")}</span>
        </label>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            className="rounded border-slate-300 text-blue-600 cursor-pointer"
            {...register("completed")}
          />
          <span>{t("completedOption")}</span>
        </label>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            className="rounded border-slate-300 text-blue-600 cursor-pointer"
            {...register("isImportant")}
          />
          <span>{t("importantOption")}</span>
        </label>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            className="rounded border-slate-300 text-blue-600 cursor-pointer"
            {...register("isUrgent")}
          />
          <span>{t("urgentOption")}</span>
        </label>
      </div>

      <div className="flex justify-end gap-2.5 border-t border-[#f1f5f9] pt-4">
        <Button variant="cancel" onClick={handleCancel}>
          {t("cancel")}
        </Button>
        <Button variant="save" type="submit" disabled={isSaving || isCreatingQuickTag}>
          {isSaving
            ? t("savingProgress")
            : isEditMode
              ? t("saveChanges")
              : t("createTask")}
        </Button>
      </div>
    </form>
  );
};

export default TaskForm;
