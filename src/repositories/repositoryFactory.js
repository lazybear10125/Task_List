import { createMemoryRepository } from "./memory/MemoryRepository";

const REPOSITORY_DRIVERS = {
  memory: createMemoryRepository,
};

export const createRepositories = (driver = "memory", options = {}) => {
  const factory = REPOSITORY_DRIVERS[driver] || REPOSITORY_DRIVERS.memory;
  return factory(options);
};

let defaultRepositoriesInstance = null;

export const getRepositories = () => {
  if (!defaultRepositoriesInstance) {
    defaultRepositoriesInstance = createRepositories("memory");
  }
  return defaultRepositoriesInstance;
};

export const resetDefaultRepositoriesForTesting = () => {
  defaultRepositoriesInstance = createRepositories("memory");
  return defaultRepositoriesInstance;
};
