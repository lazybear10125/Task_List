import { z } from "zod";

import { normalizeText } from "./normalize.js";

export const TAG_COLORS = [
  "#2563eb",
  "#4f46e5",
  "#059669",
  "#d97706",
  "#dc2626",
  "#9333ea",
  "#0891b2",
  "#475569",
];

export const tagSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Tag name is required")
    .max(20, "Tag name must be at most 20 characters"),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Please choose a valid hex color"),
});

export const createTagSchema = (tags = [], currentTagId = null) =>
  tagSchema.superRefine((data, ctx) => {
    const isDuplicate = tags.some(
      (tag) =>
        String(tag.id) !== String(currentTagId) &&
        normalizeText(tag.name) === normalizeText(data.name),
    );
    if (isDuplicate) {
      ctx.addIssue({
        code: "custom",
        path: ["name"],
        message: "This tag name already exists",
      });
    }
  });
