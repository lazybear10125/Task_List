import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";

import Button from "../../button/button";

const MenuProp = ({
  isOpen,
  onClose,
  title = "Menu",
  groups = [],
  selectedGroupId = null,
  onSelectGroup,
  onNavigateHome,
  onResetGroups,
  children,
}) => {
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose?.();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleGroupClick = (groupId) => {
    onSelectGroup?.(groupId);
    onClose?.();
  };

  const handleHomeClick = () => {
    onNavigateHome?.();
    onClose?.();
  };

  const handleResetClick = () => {
    onResetGroups?.();
    onClose?.();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="menu-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex"
          onClick={onClose}
        >
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "tween", duration: 0.25, ease: "easeInOut" }}
            className="bg-white h-full w-72 sm:w-80 md:w-96 max-w-[85vw] p-5 sm:p-6 shadow-2xl flex flex-col gap-4"
            onClick={(event) => event.stopPropagation()}
            aria-label={title}
          >
            <div className="flex justify-between items-center border-b border-[#f1f5f9] pb-3">
              <h2 className="m-0 text-[18px] font-bold text-[#0f172a]">
                {title}
              </h2>
              <button
                type="button"
                className="bg-transparent border-0 text-[18px] text-[#94a3b8] hover:text-[#475569] cursor-pointer p-1 leading-none"
                onClick={onClose}
                aria-label="Close menu"
              >
                ✕
              </button>
            </div>

            {onNavigateHome && (
              <Button
                type="button"
                variant="item_menu"
                className="justify-start py-2"
                onClick={handleHomeClick}
              >
                Home (All Groups)
              </Button>
            )}

            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-[#64748b] pt-1">
              <span>Groups</span>
              <span>{groups.length}</span>
            </div>

            <div className="flex-1 overflow-y-auto flex flex-col gap-2 pr-0.5">
              {children ??
                (groups.length === 0 ? (
                  <p className="m-0 text-sm text-[#94a3b8] text-center py-6 border border-dashed border-[#e2e8f0] rounded-lg">
                    No groups available
                  </p>
                ) : (
                  groups.map((group) => {
                    const isSelected =
                      selectedGroupId != null &&
                      String(selectedGroupId) === String(group.id);

                    return (
                      <Button
                        key={group.id}
                        type="button"
                        variant="item_menu"
                        aria-current={isSelected ? "true" : undefined}
                        className={
                          isSelected
                            ? "justify-between py-2 bg-[#eff6ff] !border-[#2563eb] !text-[#2563eb] font-bold"
                            : "justify-between py-2"
                        }
                        onClick={() => handleGroupClick(group.id)}
                      >
                        <span className="truncate">{group.title}</span>
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${
                            isSelected
                              ? "bg-[#dbeafe] text-[#1d4ed8]"
                              : "bg-[#f1f5f9] text-[#64748b]"
                          }`}
                        >
                          {group.tasks?.length || 0}
                        </span>
                      </Button>
                    );
                  })
                ))}
            </div>

            {onResetGroups && (
              <div className="border-t border-[#f1f5f9] pt-3">
                <Button
                  type="button"
                  variant="reset"
                  className="w-full justify-center py-2 text-sm"
                  onClick={handleResetClick}
                >
                  Reset Default Groups
                </Button>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default MenuProp;
