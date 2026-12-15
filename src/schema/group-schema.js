import { z } from "zod";

import { getTranslator } from "../constants/i18n.js";
import { normalizeText } from "./normalize.js";

const defaultT = getTranslator("en");

export const groupSchema = z.object({
  groupTitle: z
    .string()
    .trim()
    .min(1, " ")
    .max(20, "Group name must be at most 20 characters"),
});

export const createGroupSchema = (
  groups = [],
  currentGroupId = null,
  t = defaultT,
) =>
  z.object({
    groupTitle: z
      .string()
      .trim()
      .min(1, " ")
      .max(20, t("valGroupMax"))
      .refine(
        (value) =>
          !groups.some(
            (group) =>
              String(group.id) !== String(currentGroupId) &&
              normalizeText(group.title) === normalizeText(value),
          ),
        { message: "" },
      ),
  });
