import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { createTaskSchema } from "../../../schema";
import Button from "../../button/button";

const getFieldBorderClass = (hasError) =>
  hasError
    ? "border-[#ef4444] focus:border-[#ef4444]"
    : "border-[#cbd5e1] focus:border-[#2563eb]";

const TaskForm = ({
  groups = [],
  defaultStatus,
  taskToEdit = null,
  onClose,
  onSaveTask,
}) => {
  const isEditMode = Boolean(taskToEdit);
  const initialValues = {
    title: taskToEdit?.title || "",
    description: taskToEdit?.description || "",
    status: String(taskToEdit?.status ?? defaultStatus ?? groups[0]?.id ?? 1),
  };

  const schema = useMemo(
    () => createTaskSchema(groups, taskToEdit?.id),
    [groups, taskToEdit?.id],
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: initialValues,
  });

  const handleCancel = () => {
    reset(initialValues);
    onClose?.();
  };

  const handleFormSubmit = (formValues) => {
    if (!onSaveTask) return;

    const taskPayload = {
      title: formValues.title,
      description: formValues.description,
      status: formValues.status,
    };

    onSaveTask(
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
          Title <span className="text-[#ef4444]">*</span>
        </label>
        <input
          id="task-title"
          type="text"
          aria-invalid={Boolean(errors.title)}
          className={`border rounded-lg px-3 py-2 text-sm outline-none ${getFieldBorderClass(errors.title)}`}
          placeholder="Enter task title..."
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
          Description <span className="text-[#ef4444]">*</span>
        </label>
        <textarea
          id="task-description"
          rows="4"
          aria-invalid={Boolean(errors.description)}
          className={`border rounded-lg px-3 py-2 text-sm outline-none resize-y ${getFieldBorderClass(errors.description)}`}
          placeholder="Enter task description..."
          {...register("description")}
        />
        {errors.description && (
          <p className="m-0 mt-1 text-xs text-[#ef4444]">
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="flex flex-col">
        <label
          htmlFor="task-status"
          className="text-[13px] font-semibold text-[#334155] mb-1.5"
        >
          Status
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

      <div className="flex justify-end gap-2.5 border-t border-[#f1f5f9] pt-4">
        <Button variant="cancel" onClick={handleCancel}>
          Cancel
        </Button>
        <Button variant="save" type="submit">
          {isEditMode ? "Save Changes" : "Create Task"}
        </Button>
      </div>
    </form>
  );
};

export default TaskForm;
