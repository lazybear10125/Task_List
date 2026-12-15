import { useEffect, useRef, useState } from "react";

import {
  useOptionalTodoContext,
  useTranslation,
} from "../../context/TodoContext";
import Button from "../button/button";

const GroupMenu = ({ group, onAddTask, onEditGroup, onDeleteGroup }) => {
  const t = useTranslation();
  const todoCtx = useOptionalTodoContext();
  const isDeletingGroup =
    todoCtx?.isActionPending?.(`todo:deleteGroup:${group.id}`) ?? false;
  const isUpdatingGroup =
    todoCtx?.isActionPending?.(`todo:updateGroup:${group.id}`) ?? false;
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  const handleClose = () => {
    setIsOpen(false);
  };

  const handleToggle = (event) => {
    event.stopPropagation();
    setIsOpen((prevIsOpen) => !prevIsOpen);
  };

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event) => {
      if (!menuRef.current || menuRef.current.contains(event.target)) return;
      setIsOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const handleAddTask = () => {
    onAddTask?.(group.id);
    handleClose();
  };

  const handleEditGroup = () => {
    onEditGroup?.(group);
    handleClose();
  };

  const handleDeleteGroup = () => {
    onDeleteGroup?.(group.id);
    handleClose();
  };

  return (
    <div ref={menuRef} className="relative inline-block">
      <button
        type="button"
        title={t("groupMenu")}
        aria-label={t("groupMenu")}
        className="p-1.5 text-[#64748b] hover:text-[#0f172a] hover:bg-[#e2e8f0] rounded-md cursor-pointer transition-colors flex items-center justify-center border-0 bg-transparent"
        onClick={handleToggle}
      >
        <svg
          className="w-4 h-4 fill-current pointer-events-none"
          viewBox="0 0 24 24"
        >
          <circle cx="5" cy="12" r="2" />
          <circle cx="12" cy="12" r="2" />
          <circle cx="19" cy="12" r="2" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-1.5 z-30 bg-white border border-[#e2e8f0] rounded-lg shadow-lg p-2 flex flex-col gap-1.5 min-w-32.5">
          {onAddTask && (
            <Button
              variant="add"
              disabled={isDeletingGroup}
              className="text-xs px-2.5 py-1.5 w-full justify-center disabled:opacity-50"
              onClick={handleAddTask}
            >
              {t("addTask")}
            </Button>
          )}

          {onEditGroup && (
            <Button
              variant="edit"
              disabled={isDeletingGroup || isUpdatingGroup}
              className="text-xs px-2.5 py-1.5 w-full justify-center disabled:opacity-50"
              onClick={handleEditGroup}
            >
              {t("editGroup")}
            </Button>
          )}

          {onDeleteGroup && (
            <Button
              variant="delete"
              disabled={isDeletingGroup}
              className="text-xs px-2.5 py-1.5 w-full justify-center disabled:opacity-50"
              onClick={handleDeleteGroup}
            >
              {t("deleteGroup")}
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export default GroupMenu;
