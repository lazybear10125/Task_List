export const createUniqueNumericId = (existingIds = []) => {
  let candidate = Date.now();
  const idSet = new Set(existingIds.map((id) => String(id)));
  while (idSet.has(String(candidate))) {
    candidate += 1;
  }
  return candidate;
};

export const createSubtaskId = (index = 0) =>
  `${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`;

export const createSessionId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
