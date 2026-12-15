import { useEffect, useMemo, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  CheckSquare,
  Folder,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RotateCcw,
  User,
  X,
} from "lucide-react";

import { ROUTE_LABEL_KEYS } from "../../constants/i18n";
import {
  APP_ROUTES,
  SETTINGS_NAV_ITEM,
  SIDEBAR_SECTIONS,
} from "../../constants/navigation";
import { useTodoContext } from "../../context/TodoContext";
import { getSidebarCounts } from "../../utils/task-selectors";

const SidebarTooltip = ({ tooltip }) => {
  if (!tooltip) return null;

  return (
    <div
      role="tooltip"
      style={{ top: tooltip.top, left: tooltip.left }}
      className="fixed z-50 -translate-y-1/2 pointer-events-none rounded-md bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white shadow-lg whitespace-nowrap"
    >
      {tooltip.label}
    </div>
  );
};

const SidebarContent = ({
  collapsed = false,
  isMobile = false,
  onNavigate,
  onCloseMobile,
}) => {
  const location = useLocation();
  const {
    groups,
    tags,
    customFilters,
    settings,
    t,
    selectedGroupId,
    selectGroup,
    clearSelectedGroup,
    handleOpenAddGroupModal,
    resetAllGroups,
    toggleSidebarCollapsed,
  } = useTodoContext();

  const [hoveredTooltip, setHoveredTooltip] = useState(null);

  const counts = useMemo(
    () =>
      getSidebarCounts(groups, {
        tags: tags.length,
        filters: customFilters.length,
      }),
    [groups, tags.length, customFilters.length],
  );

  const showTooltip = (event, label) => {
    if (!collapsed || isMobile) return;
    const rect = event.currentTarget.getBoundingClientRect();
    setHoveredTooltip({
      label,
      top: rect.top + rect.height / 2,
      left: rect.right + 10,
    });
  };

  const hideTooltip = () => {
    setHoveredTooltip(null);
  };

  const handleGroupSelect = (groupId) => {
    selectGroup(groupId);
    onNavigate?.();
  };

  const handleAddGroupClick = () => {
    handleOpenAddGroupModal();
    onNavigate?.();
  };

  const handleResetClick = () => {
    resetAllGroups();
    onNavigate?.();
  };

  const SettingsIcon = SETTINGS_NAV_ITEM.icon;

  return (
    <div className="flex h-full flex-col bg-white border-r border-slate-200 select-none">
      {/* Top Brand & Toggle */}
      <div
        className={`flex items-center border-b border-slate-100 px-3 py-3.5 ${
          collapsed && !isMobile ? "justify-center" : "justify-between"
        }`}
      >
        {(!collapsed || isMobile) && (
          <NavLink
            to={APP_ROUTES.HOME}
            onClick={() => {
              clearSelectedGroup();
              onNavigate?.();
            }}
            className="flex items-center gap-2.5 text-slate-900 no-underline min-w-0"
          >
            <span
              data-accent-bg="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white shadow-xs"
            >
              <CheckSquare className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="m-0 truncate text-sm font-bold tracking-tight text-slate-900">
                {settings.appName || "Task_Todo"}
              </p>
              <p className="m-0 truncate text-[11px] text-slate-500">
                {t("personalWorkspace")}
              </p>
            </div>
          </NavLink>
        )}

        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label={t("closeSidebar")}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 cursor-pointer transition-colors border-0 bg-transparent"
          >
            <X className="h-5 w-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              hideTooltip();
              toggleSidebarCollapsed();
            }}
            onMouseEnter={(e) =>
              showTooltip(
                e,
                collapsed ? t("expandSidebar") : t("collapseSidebar"),
              )
            }
            onMouseLeave={hideTooltip}
            aria-label={collapsed ? t("expandSidebar") : t("collapseSidebar")}
            title={collapsed ? t("expandSidebar") : t("collapseSidebar")}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 cursor-pointer transition-colors border-0 bg-transparent"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4.5 w-4.5" />
            ) : (
              <PanelLeftClose className="h-4.5 w-4.5" />
            )}
          </button>
        )}
      </div>

      {/* User Profile Card */}
      <div
        className={`border-b border-slate-100 px-3 py-2.5 ${
          collapsed && !isMobile ? "flex justify-center" : ""
        }`}
      >
        <NavLink
          to={APP_ROUTES.SETTINGS}
          onClick={() => onNavigate?.()}
          onMouseEnter={(e) => showTooltip(e, t("workspaceProfile"))}
          onMouseLeave={hideTooltip}
          aria-label={t("workspaceProfile")}
          className={`flex items-center gap-2.5 rounded-lg p-1.5 text-slate-700 hover:bg-slate-100 transition-colors no-underline ${
            collapsed && !isMobile ? "justify-center" : ""
          }`}
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-700 border border-slate-200">
            <User className="h-4 w-4" />
          </span>
          {(!collapsed || isMobile) && (
            <div className="min-w-0 flex-1">
              <p className="m-0 truncate text-xs font-semibold text-slate-800">
                {t("myWorkspace")}
              </p>
              <p className="m-0 truncate text-[11px] text-slate-500">
                {t("workspaceSummary", {
                  groups: counts.groups,
                  tasks: counts.allTasks,
                })}
              </p>
            </div>
          )}
        </NavLink>
      </div>

      {/* Scrollable Navigation */}
      <nav
        aria-label="Primary sidebar navigation"
        className="flex-1 overflow-y-auto overflow-x-hidden px-2.5 py-3 space-y-5"
      >
        {SIDEBAR_SECTIONS.map((section) => (
          <div key={section.id} className="space-y-1">
            {(!collapsed || isMobile) && (
              <p className="m-0 px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {t(section.id) || section.label}
              </p>
            )}

            {section.items.map((item) => {
              const Icon = item.icon;
              const badgeCount = item.countKey ? counts[item.countKey] : null;
              const itemLabel = ROUTE_LABEL_KEYS[item.path]
                ? t(ROUTE_LABEL_KEYS[item.path])
                : item.label;

              return (
                <NavLink
                  key={item.id}
                  to={item.path}
                  onClick={() => {
                    if (item.path === APP_ROUTES.HOME) {
                      clearSelectedGroup();
                    }
                    onNavigate?.();
                  }}
                  onMouseEnter={(e) => showTooltip(e, itemLabel)}
                  onMouseLeave={hideTooltip}
                  title={collapsed && !isMobile ? itemLabel : undefined}
                  aria-label={itemLabel}
                  className={({ isActive }) =>
                    `group flex items-center rounded-lg px-2.5 py-2 text-sm font-medium transition-colors no-underline ${
                      collapsed && !isMobile
                        ? "justify-center"
                        : "justify-between gap-2.5"
                    } ${
                      isActive
                        ? "bg-blue-50 text-blue-700 font-semibold"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span
                        data-accent-active={isActive ? "true" : undefined}
                        className="flex items-center gap-2.5 min-w-0 rounded-md"
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            isActive
                              ? "text-blue-600"
                              : "text-slate-500 group-hover:text-slate-700"
                          }`}
                        />
                        {(!collapsed || isMobile) && (
                          <span className="truncate">{itemLabel}</span>
                        )}
                      </span>

                      {(!collapsed || isMobile) && badgeCount !== null && (
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            isActive
                              ? "bg-blue-100 text-blue-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {badgeCount}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}

            {/* Insert Lists (My Groups) right after General */}
            {section.id === "general" && (
              <div className="pt-4 space-y-1">
                {!collapsed || isMobile ? (
                  <div className="flex items-center justify-between px-2.5 pb-1">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      {t("lists")} ({groups.length})
                    </span>
                    <button
                      type="button"
                      onClick={handleAddGroupClick}
                      aria-label={t("addGroup")}
                      title={t("addGroup")}
                      className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-blue-600 cursor-pointer transition-colors border-0 bg-transparent"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="flex justify-center pb-1">
                    <button
                      type="button"
                      onClick={handleAddGroupClick}
                      onMouseEnter={(e) => showTooltip(e, t("addGroup"))}
                      onMouseLeave={hideTooltip}
                      aria-label={t("addGroup")}
                      title={t("addGroup")}
                      className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-blue-600 cursor-pointer transition-colors border-0 bg-transparent"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                )}

                {groups.length === 0 ? (
                  (!collapsed || isMobile) && (
                    <p className="m-0 px-2.5 py-2 text-xs text-slate-400">
                      {t("noGroupsYet")}
                    </p>
                  )
                ) : (
                  groups.map((group) => {
                    const isSelected =
                      location.pathname === APP_ROUTES.HOME &&
                      selectedGroupId != null &&
                      String(selectedGroupId) === String(group.id);

                    return (
                      <button
                        key={group.id}
                        type="button"
                        onClick={() => handleGroupSelect(group.id)}
                        onMouseEnter={(e) =>
                          showTooltip(
                            e,
                            `${group.title} (${group.tasks?.length || 0})`,
                          )
                        }
                        onMouseLeave={hideTooltip}
                        title={
                          collapsed && !isMobile
                            ? `${group.title} (${group.tasks?.length || 0})`
                            : undefined
                        }
                        aria-current={isSelected ? "true" : undefined}
                        className={`w-full flex items-center rounded-lg px-2.5 py-2 text-sm font-medium cursor-pointer transition-colors border-0 ${
                          collapsed && !isMobile
                            ? "justify-center"
                            : "justify-between gap-2.5 text-left"
                        } ${
                          isSelected
                            ? "bg-blue-50 text-blue-700 font-semibold"
                            : "bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Folder
                            className={`h-4 w-4 shrink-0 ${
                              isSelected ? "text-blue-600" : "text-slate-400"
                            }`}
                          />
                          {(!collapsed || isMobile) && (
                            <span className="truncate">{group.title}</span>
                          )}
                        </span>

                        {(!collapsed || isMobile) && (
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              isSelected
                                ? "bg-blue-100 text-blue-700"
                                : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            {group.tasks?.length || 0}
                          </span>
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </div>
        ))}
      </nav>

      {/* Bottom Actions & Settings */}
      <div className="border-t border-slate-100 p-2.5 space-y-1">
        <button
          type="button"
          onClick={handleResetClick}
          onMouseEnter={(e) => showTooltip(e, t("resetDefaultGroups"))}
          onMouseLeave={hideTooltip}
          title={collapsed && !isMobile ? t("resetDefaultGroups") : undefined}
          className={`w-full flex items-center rounded-lg px-2.5 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer transition-colors border-0 bg-transparent ${
            collapsed && !isMobile ? "justify-center" : "gap-2.5 text-left"
          }`}
        >
          <RotateCcw className="h-4 w-4 shrink-0 text-slate-500" />
          {(!collapsed || isMobile) && (
            <span className="truncate">{t("resetDefaultGroups")}</span>
          )}
        </button>

        <NavLink
          to={SETTINGS_NAV_ITEM.path}
          onClick={() => onNavigate?.()}
          onMouseEnter={(e) => showTooltip(e, t("settings"))}
          onMouseLeave={hideTooltip}
          title={collapsed && !isMobile ? t("settings") : undefined}
          className={({ isActive }) =>
            `flex items-center rounded-lg px-2.5 py-2 text-sm font-medium transition-colors no-underline ${
              collapsed && !isMobile ? "justify-center" : "gap-2.5"
            } ${
              isActive
                ? "bg-blue-50 text-blue-700 font-semibold"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`
          }
        >
          {({ isActive }) => (
            <>
              <SettingsIcon
                className={`h-4 w-4 shrink-0 ${
                  isActive ? "text-blue-600" : "text-slate-500"
                }`}
              />
              {(!collapsed || isMobile) && (
                <span className="truncate">{t("settings")}</span>
              )}
            </>
          )}
        </NavLink>
      </div>

      <SidebarTooltip tooltip={hoveredTooltip} />
    </div>
  );
};

const Sidebar = () => {
  const { isSidebarCollapsed, isMobileSidebarOpen, closeMobileSidebar } =
    useTodoContext();

  useEffect(() => {
    if (!isMobileSidebarOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeMobileSidebar();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMobileSidebarOpen, closeMobileSidebar]);

  return (
    <>
      {/* Desktop Persistent Collapsible Sidebar */}
      <aside
        aria-label="Desktop sidebar"
        className={`hidden lg:block shrink-0 sticky top-0 h-screen transition-[width] duration-200 ease-in-out ${
          isSidebarCollapsed ? "w-[72px]" : "w-64"
        }`}
      >
        <SidebarContent collapsed={isSidebarCollapsed} />
      </aside>

      {/* Mobile & Tablet Overlay Sidebar */}
      <AnimatePresence>
        {isMobileSidebarOpen && (
          <motion.div
            key="sidebar-mobile-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex bg-black/40 backdrop-blur-[2px] lg:hidden"
            onClick={closeMobileSidebar}
          >
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.22, ease: "easeInOut" }}
              className="h-full w-72 max-w-[85vw] shadow-2xl"
              onClick={(event) => event.stopPropagation()}
              aria-label="Mobile navigation sidebar"
            >
              <SidebarContent
                isMobile
                onNavigate={closeMobileSidebar}
                onCloseMobile={closeMobileSidebar}
              />
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;
