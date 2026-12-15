import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

import { APP_ROUTES } from "../constants/navigation";

export const KEYBOARD_SHORTCUTS = [
  { keys: ["N"], descriptionKey: "shortcutNewTask" },
  { keys: ["/"], descriptionKey: "shortcutFocusSearch" },
  { keys: ["G", "H"], descriptionKey: "shortcutGoHome" },
  { keys: ["G", "I"], descriptionKey: "shortcutGoInbox" },
  { keys: ["G", "T"], descriptionKey: "shortcutGoToday" },
  { keys: ["G", "C"], descriptionKey: "shortcutGoCalendar" },
  { keys: ["G", "K"], descriptionKey: "shortcutGoKanban" },
  { keys: ["G", "S"], descriptionKey: "shortcutGoSettings" },
  { keys: ["Esc"], descriptionKey: "shortcutEscape" },
];

const isEditableElement = (target) => {
  if (!target || !(target instanceof Element)) return false;
  const tagName = target.tagName.toLowerCase();
  if (tagName === "input" || tagName === "textarea" || tagName === "select") {
    return true;
  }
  if (target.getAttribute("contenteditable") === "true" || target.isContentEditable) {
    return true;
  }
  return false;
};

export const useKeyboardShortcuts = ({
  enabled = true,
  onNewTask,
  onFocusSearch,
  onEscape,
} = {}) => {
  const navigate = useNavigate();
  const chordPrefixRef = useRef("");
  const chordTimerRef = useRef(null);

  useEffect(() => {
    if (!enabled) return;

    const clearChord = () => {
      chordPrefixRef.current = "";
      if (chordTimerRef.current) {
        window.clearTimeout(chordTimerRef.current);
        chordTimerRef.current = null;
      }
    };

    const handleKeyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }

      const key = event.key;
      const lowerKey = key.toLowerCase();

      if (key === "Escape") {
        clearChord();
        onEscape?.();
        return;
      }

      if (isEditableElement(event.target)) {
        return;
      }

      // Handle G + <key> navigation chord
      if (chordPrefixRef.current === "g") {
        const routeMap = {
          h: APP_ROUTES.HOME,
          i: APP_ROUTES.INBOX,
          t: APP_ROUTES.TODAY,
          c: APP_ROUTES.CALENDAR,
          k: APP_ROUTES.KANBAN,
          s: APP_ROUTES.SETTINGS,
        };
        const targetRoute = routeMap[lowerKey];
        clearChord();
        if (targetRoute) {
          event.preventDefault();
          navigate(targetRoute);
        }
        return;
      }

      if (lowerKey === "g") {
        chordPrefixRef.current = "g";
        if (chordTimerRef.current) {
          window.clearTimeout(chordTimerRef.current);
        }
        chordTimerRef.current = window.setTimeout(() => {
          chordPrefixRef.current = "";
          chordTimerRef.current = null;
        }, 1000);
        return;
      }

      if (lowerKey === "n") {
        event.preventDefault();
        onNewTask?.();
        return;
      }

      if (key === "/") {
        event.preventDefault();
        onFocusSearch?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      clearChord();
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [enabled, navigate, onNewTask, onFocusSearch, onEscape]);
};

export default useKeyboardShortcuts;
