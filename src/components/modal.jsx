import { useEffect } from "react";

import { useTranslation } from "../context/TodoContext";

const Modal = ({
  isOpen,
  onClose,
  title,
  maxWidthClass = "max-w-110",
  children,
}) => {
  const t = useTranslation();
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

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/50 flex justify-center items-center p-4 z-50"
      onClick={onClose}
    >
      <div
        className={`bg-white rounded-xl w-full ${maxWidthClass} max-h-[90vh] overflow-y-auto p-6 shadow-[0_10px_25px_rgba(0,0,0,0.15)] flex flex-col gap-4`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex justify-between items-center border-b border-[#f1f5f9] pb-3">
          <h2 className="m-0 text-[18px] font-bold text-[#0f172a]">{title}</h2>
          <button
            type="button"
            className="bg-transparent border-0 text-[18px] text-[#94a3b8] hover:text-[#475569] cursor-pointer p-0 leading-none"
            onClick={onClose}
            aria-label={t("closeModal")}
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export default Modal;
