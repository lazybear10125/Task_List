import { useCallback, useEffect, useMemo, useState } from "react";

import { getTranslator } from "../constants/i18n";
import { DEFAULT_SETTINGS } from "../repositories/memory/MemoryRepository";
import { getRepositories } from "../repositories/repositoryFactory";
import { setSwalButtonLabels } from "../sweetalert";
import { useMutationTracker } from "./useMutationTracker";
import { runOptimisticMutation, useOptimisticState } from "./useOptimisticState";

export { DEFAULT_SETTINGS };

export const ACCENT_COLORS = [
  { id: "blue", label: "Blue", hex: "#2563eb", hover: "#1d4ed8", soft: "#eff6ff" },
  { id: "indigo", label: "Indigo", hex: "#4f46e5", hover: "#4338ca", soft: "#eef2ff" },
  { id: "emerald", label: "Emerald", hex: "#059669", hover: "#047857", soft: "#ecfdf5" },
  { id: "rose", label: "Rose", hex: "#e11d48", hover: "#be123c", soft: "#fff1f2" },
  { id: "amber", label: "Amber", hex: "#d97706", hover: "#b45309", soft: "#fffbeb" },
  { id: "violet", label: "Violet", hex: "#7c3aed", hover: "#6d28d9", soft: "#f5f3ff" },
];

const getSystemPrefersDark = () => {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
};

export const applySettingsOptimisticOp = (settings, op) => {
  if (!op) return settings;

  switch (op.type) {
    case "updateSettings":
      return {
        ...settings,
        ...op.partial,
      };

    case "resetSettings":
      return { ...DEFAULT_SETTINGS };

    default:
      return settings;
  }
};

export const useSettingsLogic = ({
  repository = getRepositories().settings,
  mutationTracker,
} = {}) => {
  const localTracker = useMutationTracker();
  const tracker = mutationTracker || localTracker;

  const optimisticStore = useOptimisticState(
    { ...DEFAULT_SETTINGS },
    applySettingsOptimisticOp,
  );
  const { state: settings, hydrate: hydrateSettings } = optimisticStore;

  const [systemPrefersDark, setSystemPrefersDark] = useState(getSystemPrefersDark);

  const getConfirmedTranslator = useCallback(
    () => getTranslator(optimisticStore.confirmedRef.current.language),
    [optimisticStore.confirmedRef],
  );

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = (event) => {
      setSystemPrefersDark(event.matches);
    };
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  const resolvedTheme = useMemo(() => {
    if (settings.themeMode === "system") {
      return systemPrefersDark ? "dark" : "light";
    }
    return settings.themeMode === "dark" ? "dark" : "light";
  }, [settings.themeMode, systemPrefersDark]);

  const activeAccent = useMemo(
    () =>
      ACCENT_COLORS.find((c) => c.hex === settings.accentColor) ||
      ACCENT_COLORS[0],
    [settings.accentColor],
  );

  // Sync theme attributes, accent CSS variables, document title, and SweetAlert button labels
  useEffect(() => {
    const translator = getTranslator(settings.language);
    setSwalButtonLabels({
      ok: translator("ok"),
      delete: translator("delete"),
      cancel: translator("cancel"),
    });

    if (typeof document === "undefined") return;
    const root = document.documentElement;
    root.setAttribute("data-theme", resolvedTheme);
    root.style.setProperty("--app-accent", activeAccent.hex);
    root.style.setProperty("--app-accent-hover", activeAccent.hover);
    root.style.setProperty("--app-accent-soft", activeAccent.soft);
    root.lang = settings.language;
    document.title = settings.appName.trim() || "Task_Todo";
  }, [resolvedTheme, activeAccent, settings.language, settings.appName]);

  const updateSettings = useCallback(
    async (partial) => {
      const outcome = await runOptimisticMutation({
        tracker,
        optimisticStore,
        lockKey: `settings:update:${Object.keys(partial || {}).sort().join(",")}`,
        entityKeys: ["settings"],
        op: { type: "updateSettings", partial },
        execute: () => repository.updateSettings(partial),
        getTranslator: getConfirmedTranslator,
      });
      return outcome.ok ? outcome.result : null;
    },
    [getConfirmedTranslator, optimisticStore, repository, tracker],
  );

  const resetSettings = useCallback(async () => {
    const outcome = await runOptimisticMutation({
      tracker,
      optimisticStore,
      lockKey: "settings:reset",
      entityKeys: ["settings"],
      op: { type: "resetSettings" },
      execute: () => repository.resetSettings(),
      getTranslator: getConfirmedTranslator,
    });
    return outcome.ok ? outcome.result : null;
  }, [getConfirmedTranslator, optimisticStore, repository, tracker]);

  return {
    settings,
    resolvedTheme,
    activeAccent,
    hydrateSettings,
    updateSettings,
    resetSettings,
  };
};

export default useSettingsLogic;
