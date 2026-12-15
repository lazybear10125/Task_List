/**
 * FilterRepository Contract
 * Expected methods:
 * - getInitialSnapshot(): CustomFilter[]
 * - getFilters(): Promise<CustomFilter[]>
 * - saveFilter(payload: { id?, name, conditions }): Promise<{ filters: CustomFilter[], filter: CustomFilter | null, isUpdate: boolean }>
 * - deleteFilter(filterId): Promise<CustomFilter[]>
 */
export const FILTER_REPOSITORY_METHODS = [
  "getInitialSnapshot",
  "getFilters",
  "saveFilter",
  "deleteFilter",
];
