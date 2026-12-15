/**
 * TodoRepository Contract
 * All read/write methods return Promises so MemoryRepository can later be
 * swapped with HttpApiRepository without changing business hooks or UI.
 *
 * Expected methods:
 * - getInitialSnapshot(): Group[]
 * - getGroups(): Promise<Group[]>
 * - resetGroups(): Promise<Group[]>
 * - addGroup(title: string): Promise<{ groups: Group[], group: Group }>
 * - updateGroup(group: { id, title }): Promise<{ groups: Group[], group: Group | null }>
 * - deleteGroup(groupId): Promise<Group[]>
 * - addTask(taskPayload): Promise<{ groups: Group[], task: Task | null }>
 * - updateTask(taskPayload): Promise<{ groups: Group[], task: Task | null }>
 * - deleteTask(taskId): Promise<Group[]>
 * - moveTaskToGroup(taskId, newStatus): Promise<Group[]>
 * - toggleTaskComplete(taskId): Promise<Group[]>
 * - toggleTaskPin(taskId): Promise<Group[]>
 * - toggleSubtask(taskId, subtaskId): Promise<Group[]>
 * - updateTaskDates(taskId, dates): Promise<Group[]>
 * - updateTaskQuadrant(taskId, quadrant): Promise<Group[]>
 * - removeTagFromTasks(tagId): Promise<Group[]>
 */
export const TODO_REPOSITORY_METHODS = [
  "getInitialSnapshot",
  "getGroups",
  "resetGroups",
  "addGroup",
  "updateGroup",
  "deleteGroup",
  "addTask",
  "updateTask",
  "deleteTask",
  "moveTaskToGroup",
  "toggleTaskComplete",
  "toggleTaskPin",
  "toggleSubtask",
  "updateTaskDates",
  "updateTaskQuadrant",
  "removeTagFromTasks",
];
