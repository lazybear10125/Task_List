import { z } from "zod";

import { getTranslator } from "../constants/i18n.js";
import { isValidDateString, toLocalDateKey } from "../utils/date-utils.js";
import { normalizeText } from "./normalize.js";

const defaultT = getTranslator("en");

export const TASK_PRIORITIES = ["none", "low", "medium", "high"];

export const subtaskSchema = z.object({
  id: z.union([z.string(), z.number()]),
  title: z.string().trim().min(1).max(60),
  completed: z.boolean().default(false),
});

export const createTaskSchema = (
  groups = [],
  currentTaskId = null,
  t = defaultT,
) =>
  z
    .object({
      title: z
        .string()
        .trim()
        .min(1, t("valTitleRequired"))
        .max(20, t("valTitleMax")),
      description: z
        .string()
        .trim()
        .min(1, t("valDescRequired"))
        .max(50, t("valDescMax")),
      status: z.union([z.string(), z.number()]).optional(),
      priority: z.enum(TASK_PRIORITIES).optional().default("none"),
      startDate: z
        .string()
        .optional()
        .default("")
        .refine((val) => isValidDateString(val), {
          message: t("valStartDateInvalid"),
        }),
      dueDate: z
        .string()
        .optional()
        .default("")
        .refine((val) => isValidDateString(val), {
          message: t("valDueDateInvalid"),
        }),
      tagIds: z.array(z.union([z.string(), z.number()])).optional().default([]),
      subtasks: z.array(subtaskSchema).optional().default([]),
      pinned: z.boolean().optional().default(false),
      completed: z.boolean().optional().default(false),
      inInbox: z.boolean().optional().default(false),
      isImportant: z.boolean().optional().default(false),
      isUrgent: z.boolean().optional().default(false),
    })
    .refine(
      (data) => {
        const start = toLocalDateKey(data.startDate);
        const due = toLocalDateKey(data.dueDate);
        if (start && due) {
          return due >= start;
        }
        return true;
      },
      {
        message: t("valDueAfterStart"),
        path: ["dueDate"],
      },
    )
    .superRefine((data, ctx) => {
      const isDuplicate = groups
        .flatMap((group) => group.tasks || [])
        .some(
          (task) =>
            String(task.id) !== String(currentTaskId) &&
            normalizeText(task.title) === normalizeText(data.title),
        );

      if (isDuplicate) {
        ctx.addIssue({
          code: "custom",
          path: ["title"],
          message: t("valTitleDuplicate"),
        });
      }
    });

export const taskSchema = createTaskSchema();
