import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { APP_ROUTES } from "../constants/navigation";
import { useTodo } from "../pages/todo/useTodoLogic";

const TodoContext = createContext(null);

export const TodoProvider = ({ children }) => {
  const todo = useTodo();
  const navigate = useNavigate();
  const location = useLocation();

  const [selectedGroupId, setSelectedGroupId] = useState(null);
  const [pendingScrollGroupId, setPendingScrollGroupId] = useState(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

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

  const resetAllGroups = useCallback(() => {
    todo.handleResetGroups();
    setSelectedGroupId(null);
    setPendingScrollGroupId(null);
    if (location.pathname !== APP_ROUTES.HOME) {
      navigate(APP_ROUTES.HOME);
    }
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

  return <TodoContext.Provider value={value}>{children}</TodoContext.Provider>;
};

export const useTodoContext = () => {
  const context = useContext(TodoContext);
  if (!context) {
    throw new Error("useTodoContext must be used within a TodoProvider");
  }
  return context;
};
