import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FolderPlus,
  LayoutGrid,
  Menu,
  MoreHorizontal,
  Plus,
  RotateCcw,
  Search,
  Settings,
  User,
  X,
} from "lucide-react";

import { ROUTE_LABEL_KEYS, ROUTE_SUBTITLE_KEYS } from "../../constants/i18n";
import { APP_ROUTES, getPageMeta } from "../../constants/navigation";
import { useTodoContext } from "../../context/TodoContext";
import Button from "../button/button";
import { useHeaderLogic } from "./useHeaderLogic";

const Header = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    groups,
    setGroups,
    t,
    clearSelectedGroup,
    handleToggleSidebar,
    handleOpenAddTaskModal,
    handleOpenAddGroupModal,
    resetAllGroups,
  } = useTodoContext();

  const {
    register,
    searchInputValue,
    groupTitleError,
    handleSearchGroup,
    handleClearSearchInput,
    handleNavigateHome,
  } = useHeaderLogic({
    groups,
    setGroups,
    onClearSelection: clearSelectedGroup,
  });

  const [isQuickMenuOpen, setIsQuickMenuOpen] = useState(false);
  const quickMenuRef = useRef(null);

  const pageMeta = getPageMeta(location.pathname);
  const PageIcon = pageMeta.icon;
  const translatedTitle = ROUTE_LABEL_KEYS[location.pathname]
    ? t(ROUTE_LABEL_KEYS[location.pathname])
    : pageMeta.title;
  const translatedSubtitle = ROUTE_SUBTITLE_KEYS[location.pathname]
    ? t(ROUTE_SUBTITLE_KEYS[location.pathname])
    : pageMeta.subtitle;

  useEffect(() => {
    if (!isQuickMenuOpen) return;

    const handleClickOutside = (event) => {
      if (
        quickMenuRef.current &&
        !quickMenuRef.current.contains(event.target)
      ) {
        setIsQuickMenuOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsQuickMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isQuickMenuOpen]);

  const handleSearchFormSubmit = (event) => {
    event.preventDefault();
    handleSearchGroup();
  };

  return (
    <header className="sticky top-0 z-30 w-full bg-white/95 backdrop-blur-xs border-b border-[#e2e8f0] px-4 sm:px-6 py-3 flex justify-between items-center flex-wrap gap-3">
      {/* Left: Sidebar Toggle + Current Page Title */}
      <div className="flex items-center gap-3 min-w-0">
        <Button
          type="button"
          variant="menu"
          onClick={handleToggleSidebar}
          aria-label={t("toggleSidebar")}
          title={t("toggleSidebar")}
          className="px-2.5! py-2!"
        >
          <Menu className="w-4.5 h-4.5 text-slate-700" />
        </Button>

        <button
          type="button"
          onClick={handleNavigateHome}
          className="flex items-center gap-2.5 text-left bg-transparent border-0 p-0 cursor-pointer min-w-0"
          title={t("goToHome")}
        >
          <span className="hidden sm:flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
            <PageIcon className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <h1 className="m-0 text-base sm:text-lg font-bold text-[#0f172a] truncate leading-tight">
              {translatedTitle}
            </h1>
            <p className="m-0 hidden sm:block text-xs text-slate-500 truncate">
              {translatedSubtitle}
            </p>
          </div>
        </button>
      </div>

      {/* Right: Search + Quick Add Task + Quick Actions + Profile */}
      <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap ml-auto">
        <form
          className="flex items-center gap-2 flex-wrap"
          onSubmit={handleSearchFormSubmit}
        >
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              data-search-input="true"
              placeholder={t("searchPlaceholder")}
              aria-label={t("searchPlaceholder")}
              aria-invalid={Boolean(groupTitleError)}
              className={`border rounded-lg pl-8 pr-7 py-2 text-sm outline-none w-44 sm:w-56 transition-colors ${
                groupTitleError
                  ? "border-[#ef4444] focus:border-[#ef4444]"
                  : "border-[#cbd5e1] focus:border-[#2563eb]"
              }`}
              {...register("groupTitle")}
            />
            {searchInputValue.trim() !== "" && (
              <button
                type="button"
                onClick={handleClearSearchInput}
                aria-label={t("clearSearch")}
                title={t("clearSearch")}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-700 bg-transparent border-0 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            {groupTitleError && (
              <p className="m-0 absolute top-full left-0 mt-0.5 text-[11px] leading-none text-[#ef4444] whitespace-nowrap">
                {groupTitleError}
              </p>
            )}
          </div>

          <Button className="flex px-3!" type="submit" variant="search">
            <Search className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t("search")}</span>
          </Button>
        </form>

        <Button
          type="button"
          variant="add"
          data-accent-bg="true"
          className="px-3.5!"
          onClick={() => handleOpenAddTaskModal()}
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">{t("addTask")}</span>
        </Button>

        {/* Quick Actions Menu */}
        <div ref={quickMenuRef} className="relative">
          <Button
            type="button"
            variant="menu"
            className="px-2.5! py-2!"
            onClick={() => setIsQuickMenuOpen((prev) => !prev)}
            aria-label={t("quickActions")}
            aria-expanded={isQuickMenuOpen}
            title={t("quickActions")}
          >
            <MoreHorizontal className="w-4 h-4" />
          </Button>

          {isQuickMenuOpen && (
            <div
              role="menu"
              className="absolute right-0 top-full mt-1.5 w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg z-40 flex flex-col gap-0.5"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setIsQuickMenuOpen(false);
                  handleOpenAddGroupModal();
                }}
                className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer border-0 bg-transparent"
              >
                <FolderPlus className="w-4 h-4 text-blue-600" />
                <span>{t("addGroup")}</span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setIsQuickMenuOpen(false);
                  handleOpenAddTaskModal();
                }}
                className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer border-0 bg-transparent"
              >
                <Plus className="w-4 h-4 text-blue-600" />
                <span>{t("addTask")}</span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setIsQuickMenuOpen(false);
                  handleNavigateHome();
                }}
                className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer border-0 bg-transparent"
              >
                <LayoutGrid className="w-4 h-4 text-slate-500" />
                <span>{t("allGroupsBoard")}</span>
              </button>

              <div className="my-1 border-t border-slate-100" />

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setIsQuickMenuOpen(false);
                  resetAllGroups();
                }}
                className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer border-0 bg-transparent"
              >
                <RotateCcw className="w-4 h-4 text-slate-500" />
                <span>{t("resetDefaultGroups")}</span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setIsQuickMenuOpen(false);
                  navigate(APP_ROUTES.SETTINGS);
                }}
                className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer border-0 bg-transparent"
              >
                <Settings className="w-4 h-4 text-slate-500" />
                <span>{t("settings")}</span>
              </button>
            </div>
          )}
        </div>

        {/* Profile / Settings Shortcut */}
        <button
          type="button"
          onClick={() => navigate(APP_ROUTES.SETTINGS)}
          aria-label={t("profileAndSettings")}
          title={t("profileAndSettings")}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer transition-colors"
        >
          <User className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};

export default Header;
