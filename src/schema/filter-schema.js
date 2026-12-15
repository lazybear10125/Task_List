import { z } from "zod";

import { normalizeText } from "./normalize.js";

export const createCustomFilterSchema = (filters = [], currentFilterId = null) =>
  z.object({
    name: z
      .string()
      .trim()
      .min(1, "Filter name is required")
      .max(30, "Filter name must be at most 30 characters")
      .refine(
        (value) =>
          !filters.some(
            (filter) =>
              String(filter.id) !== String(currentFilterId) &&
              normalizeText(filter.name) === normalizeText(value),
          ),
        { message: "This filter name already exists" },
      ),
  });
