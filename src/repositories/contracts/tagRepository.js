/**
 * TagRepository Contract
 * Expected methods:
 * - getInitialSnapshot(): Tag[]
 * - getTags(): Promise<Tag[]>
 * - addTag(payload: { name, color }): Promise<{ tags: Tag[], tag: Tag }>
 * - updateTag(payload: { id, name, color }): Promise<{ tags: Tag[], tag: Tag | null }>
 * - deleteTag(tagId): Promise<Tag[]>
 */
export const TAG_REPOSITORY_METHODS = [
  "getInitialSnapshot",
  "getTags",
  "addTag",
  "updateTag",
  "deleteTag",
];
