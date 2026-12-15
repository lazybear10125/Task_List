import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useLocation, useNavigate } from "react-router-dom";

import BootstrapGate from "../components/bootstrap-gate";
import { getTranslator } from "../constants/i18n";
import { APP_ROUTES } from "../constants/navigation";
import { useFiltersLogic } from "../hooks/useFiltersLogic";
import { useHabitsLogic } from "../hooks/useHabitsLogic";
import { useKeyboardShortcuts } from "../hooks/useKeyboardShortcuts";
import { useMutationTracker } from "../hooks/useMutationTracker";
import { usePomodoroLogic } from "../hooks/usePomodoroLogic";
import { useSettingsLogic } from "../hooks/useSettingsLogic";
import { useTagsLogic } from "../hooks/useTagsLogic";
import { useTodo } from "../pages/todo/useTodoLogic";
import { getRepositories } from "../repositories/repositoryFactory";
import { normalizeAppError } from "../utils/error-mapper";

const TodoContext = createContext(null);

export const TodoProvider = ({ children }) => {
  const repositories = useMemo(() => getRepositories(), []);
  const mutationTracker = useMutationTracker();

  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [isBootstrapped, setIsBootstrapped] = useState(false);
  const [bootstrapError, setBootstrapError] = useState(null);
  const bootstrapSeqRef = useRef(0);
  const isMountedRef = useRef(true);

  const settingsLogic = useSettingsLogic({
    repository: repositories.settings,
    mutationTracker,
  });
  const { settings, hydrateSettings } = settingsLogic;
  const t = useMemo(() => getTranslator(settings.language), [settings.language]);

  const todo = useTodo({
    defaultPriority: settings.defaultPriority,
    confirmBeforeDelete: settings.confirmBeforeDelete,
    t,
    repository: repositories.todo,
    mutationTracker,
  });
  const tagsLogic = useTagsLogic({
    onTagDeleted: todo.handleRemoveTagFromTasks,
    onTagDeleteOptimistic: todo.beginOptimisticRemoveTagFromTasks,
    onTagDeleteRollback: todo.cancelOptimisticRemoveTagFromTasks,
    t,
    repository: repositories.tag,
    mutationTracker,
  });
  const filtersLogic = useFiltersLogic({
    t,
    repository: repositories.filter,
    mutationTracker,
  });
  const pomodoroLogic = usePomodoroLogic({
    groups: todo.groups,
    t,
    repository: repositories.pomodoro,
    mutationTracker,
  });
  const habitsLogic = useHabitsLogic({
    t,
    repository: repositories.habit,
    mutationTracker,
  });

  const { hydrateGroups } = todo;
  const { hydrateTags } = tagsLogic;
  const { hydrateFilters } = filtersLogic;
  const { hydratePomodoroState } = pomodoroLogic;
  const { hydrateHabits } = habitsLogic;

  const fetchWorkspaceSnapshot = useCallback(
    () =>
      Promise.all([
        repositories.settings.getSettings(),
        repositories.todo.getGroups(),
        repositories.tag.getTags(),
        repositories.filter.getFilters(),
        repositories.habit.getHabits(),
        repositories.pomodoro.getState(),
      ]),
    [repositories],
  );

  const applyBootstrapSuccess = useCallback(
    (
      [
        settingsData,
        groupsData,
        tagsData,
        filtersData,
        habitsData,
        pomodoroData,
      ],
      requestSeq,
    ) => {
      if (!isMountedRef.current || requestSeq !== bootstrapSeqRef.current) {
        return false;
      }

      hydrateSettings(settingsData);
      hydrateGroups(groupsData);
      hydrateTags(tagsData);
      hydrateFilters(filtersData);
      hydrateHabits(habitsData);
      hydratePomodoroState(pomodoroData);
      setIsBootstrapped(true);
      setIsBootstrapping(false);
      return true;
    },
    [
      hydrateFilters,
      hydrateGroups,
      hydrateHabits,
      hydratePomodoroState,
      hydrateSettings,
      hydrateTags,
    ],
  );

  const applyBootstrapFailure = useCallback((error, requestSeq) => {
    if (!isMountedRef.current || requestSeq !== bootstrapSeqRef.current) {
      return false;
    }

    setBootstrapError(normalizeAppError(error));
    setIsBootstrapped(false);
    setIsBootstrapping(false);
    return false;
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    const requestSeq = ++bootstrapSeqRef.current;
    fetchWorkspaceSnapshot()
      .then((snapshot) => applyBootstrapSuccess(snapshot, requestSeq))
      .catch((error) => applyBootstrapFailure(error, requestSeq));
    return () => {
      isMountedRef.current = false;
    };
  }, [applyBootstrapFailure, applyBootstrapSuccess, fetchWorkspaceSnapshot]);

  const retryBootstrap = useCallback(async () => {
    const requestSeq = ++bootstrapSeqRef.current;
    setIsBootstrapping(true);
    setBootstrapError(null);
    try {
      const snapshot = await fetchWorkspaceSnapshot();
      return applyBootstrapSuccess(snapshot, requestSeq);
    } catch (error) {
      return applyBootstrapFailure(error, requestSeq);
    }
  }, [applyBootstrapFailure, applyBootstrapSuccess, fetchWorkspaceSnapshot]);

  const navigate = useNavigate();
  const location = useLocation();

  const [selectedGroupId, setSelectedGroupId] = useState(null);
  const [pendingScrollGroupId, setPendingScrollGroupId] = useState(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const handleFocusSearch = useCallback(() => {
    if (typeof document === "undefined") return;
    const searchInput = document.querySelector(
      'header input[data-search-input="true"]',
    );
    searchInput?.focus();
    searchInput?.select?.();
  }, []);

  const handleGlobalEscape = useCallback(() => {
    if (todo.showTaskModal) {
      todo.handleCloseTaskModal();
    }
    if (todo.showGroupModal) {
      todo.handleCloseGroupModal();
    }
    setIsMobileSidebarOpen(false);
  }, [todo]);

  useKeyboardShortcuts({
    enabled:
      isBootstrapped &&
      !isBootstrapping &&
      !bootstrapError &&
      settings.shortcutsEnabled,
    onNewTask: () => todo.handleOpenAddTaskModal(),
    onFocusSearch: handleFocusSearch,
    onEscape: handleGlobalEscape,
  });

  const activeSelectedGroupId = useMemo(() => {
    const exists = todo.groups.some(
      (group) => String(group.id) === String(selectedGroupId),
    );
    return exists ? selectedGroupId : null;
  }, [todo.groups, selectedGroupId]);

  const clearSelectedGroup = useCallback(() => {
    setSelectedGroupId(null);
    setPendingScrollGroupId(null);
  }, []);

  const selectGroup = useCallback(
    (groupId) => {
      const targetGroup = todo.groups.find(
        (group) => String(group.id) === String(groupId),
      );
      if (!targetGroup) {
        setSelectedGroupId(null);
        return;
      }

      setSelectedGroupId(targetGroup.id);
      setPendingScrollGroupId(targetGroup.id);

      if (location.pathname !== APP_ROUTES.HOME) {
        navigate(APP_ROUTES.HOME);
      }
    },
    [todo.groups, location.pathname, navigate],
  );

  const resetAllGroups = useCallback(async () => {
    const ok = await todo.handleResetGroups();
    if (!ok) return false;
    setSelectedGroupId(null);
    setPendingScrollGroupId(null);
    if (location.pathname !== APP_ROUTES.HOME) {
      navigate(APP_ROUTES.HOME);
    }
    return true;
  }, [todo, location.pathname, navigate]);

  const openMobileSidebar = useCallback(() => {
    setIsMobileSidebarOpen(true);
  }, []);

  const closeMobileSidebar = useCallback(() => {
    setIsMobileSidebarOpen(false);
  }, []);

  const toggleSidebarCollapsed = useCallback(() => {
    setIsSidebarCollapsed((prev) => !prev);
  }, []);

  const handleToggleSidebar = useCallback(() => {
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setIsMobileSidebarOpen((prev) => !prev);
      return;
    }
    setIsSidebarCollapsed((prev) => !prev);
  }, []);

  const value = useMemo(
    () => ({
      ...todo,
      ...tagsLogic,
      ...filtersLogic,
      ...settingsLogic,
      t,
      pomodoro: pomodoroLogic,
      habitsState: habitsLogic,
      isBootstrapping,
      isBootstrapped,
      bootstrapError,
      retryBootstrap,
      mutatingIds: mutationTracker.mutatingIds,
      pendingActionKeys: mutationTracker.pendingActionKeys,
      hasPendingMutations: mutationTracker.hasPendingMutations,
      isMutating: mutationTracker.isMutating,
      isActionPending: mutationTracker.isActionPending,
      selectedGroupId: activeSelectedGroupId,
      setSelectedGroupId,
      pendingScrollGroupId,
      setPendingScrollGroupId,
      clearSelectedGroup,
      selectGroup,
      resetAllGroups,
      isSidebarCollapsed,
      isMobileSidebarOpen,
      openMobileSidebar,
      closeMobileSidebar,
      toggleSidebarCollapsed,
      handleToggleSidebar,
    }),
    [
      todo,
      tagsLogic,
      filtersLogic,
      settingsLogic,
      t,
      pomodoroLogic,
      habitsLogic,
      isBootstrapping,
      isBootstrapped,
      bootstrapError,
      retryBootstrap,
      mutationTracker,
      activeSelectedGroupId,
      pendingScrollGroupId,
      clearSelectedGroup,
      selectGroup,
      resetAllGroups,
      isSidebarCollapsed,
      isMobileSidebarOpen,
      openMobileSidebar,
      closeMobileSidebar,
      toggleSidebarCollapsed,
      handleToggleSidebar,
    ],
  );

  const isWorkspaceReady =
    isBootstrapped && !isBootstrapping && !bootstrapError;

  return (
    <TodoContext.Provider value={value}>
      {isWorkspaceReady ? (
        children
      ) : (
        <BootstrapGate
          isBootstrapping={isBootstrapping}
          error={bootstrapError}
          onRetry={retryBootstrap}
          t={t}
        />
      )}
    </TodoContext.Provider>
  );
};

export const useTodoContext = () => {
  const context = useContext(TodoContext);
  if (!context) {
    throw new Error("useTodoContext must be used within a TodoProvider");
  }
  return context;
};

export const useOptionalTodoContext = () => useContext(TodoContext);

const fallbackTranslator = getTranslator("en");

export const useTranslation = () => {
  const context = useContext(TodoContext);
  return context?.t || fallbackTranslator;
};
