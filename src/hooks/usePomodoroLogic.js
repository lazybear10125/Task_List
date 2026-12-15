import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { getTranslator } from "../constants/i18n";
import { DEFAULT_POMODORO_DURATIONS } from "../repositories/memory/MemoryRepository";
import { getRepositories } from "../repositories/repositoryFactory";
import { getTodayDateKey } from "../utils/date-utils";
import { flattenTasks } from "../utils/task-selectors";
import { useMutationTracker } from "./useMutationTracker";
import {
  runOptimisticMutation,
  useLatestRef,
  useOptimisticState,
} from "./useOptimisticState";

export { DEFAULT_POMODORO_DURATIONS };

const defaultT = getTranslator("en");

const createDefaultPomodoroState = () => ({
  durations: { ...DEFAULT_POMODORO_DURATIONS },
  longBreakInterval: 4,
  autoSwitch: false,
  soundEnabled: true,
  sessions: [],
});

const sanitizeDurations = (nextDurations = {}) => ({
  focus: Math.min(180, Math.max(1, Number(nextDurations.focus) || 25)),
  shortBreak: Math.min(
    60,
    Math.max(1, Number(nextDurations.shortBreak) || 5),
  ),
  longBreak: Math.min(
    60,
    Math.max(1, Number(nextDurations.longBreak) || 15),
  ),
});

export const applyPomodoroOptimisticOp = (state, op) => {
  if (!op) return state;

  switch (op.type) {
    case "updateDurations":
      return {
        ...state,
        durations: sanitizeDurations(op.durations),
      };

    case "updateLongBreakInterval":
      return {
        ...state,
        longBreakInterval: Math.min(8, Math.max(2, Number(op.value) || 4)),
      };

    case "setAutoSwitch":
      return {
        ...state,
        autoSwitch: Boolean(op.value),
      };

    case "setSoundEnabled":
      return {
        ...state,
        soundEnabled: Boolean(op.value),
      };

    case "addSession":
      return {
        ...state,
        sessions: [op.session, ...(state.sessions || [])],
      };

    default:
      return state;
  }
};

const MODE_LABELS = {
  focus: "Focus",
  shortBreak: "Short Break",
  longBreak: "Long Break",
};

const playCompletionChime = () => {
  if (typeof window === "undefined") return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(587.33, now + 0.35);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.45);
  } catch {
    // Ignore audio context restrictions if autoplay policy blocks playback
  }
};

const showSessionNotification = (finishedMode, nextMode) => {
  if (
    typeof window === "undefined" ||
    !("Notification" in window) ||
    Notification.permission !== "granted"
  ) {
    return;
  }

  try {
    new Notification(`${MODE_LABELS[finishedMode]} session completed`, {
      body: `Up next: ${MODE_LABELS[nextMode]}`,
    });
  } catch {
    // Ignore notification failures in restricted contexts
  }
};

export const usePomodoroLogic = ({
  groups = [],
  t = defaultT,
  repository = getRepositories().pomodoro,
  mutationTracker,
} = {}) => {
  const localTracker = useMutationTracker();
  const tracker = mutationTracker || localTracker;

  const tRef = useLatestRef(t);
  const getTranslatorFn = useCallback(() => tRef.current, [tRef]);

  const tempSeqRef = useRef(0);
  const optimisticStore = useOptimisticState(
    createDefaultPomodoroState(),
    applyPomodoroOptimisticOp,
  );
  const { state: pomodoroState, hydrate: rawHydratePomodoro } = optimisticStore;
  const { durations, autoSwitch, soundEnabled, sessions, longBreakInterval } =
    pomodoroState;

  const [mode, setMode] = useState("focus");
  const [secondsLeft, setSecondsLeft] = useState(
    DEFAULT_POMODORO_DURATIONS.focus * 60,
  );
  const [isRunning, setIsRunning] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [linkedTaskId, setLinkedTaskId] = useState("");
  const [focusCycleCount, setFocusCycleCount] = useState(0);

  const targetEndTimeRef = useRef(null);
  const latestStateRef = useRef(null);

  const hydratePomodoroState = useCallback(
    (nextState) => {
      const normalized = {
        durations: nextState?.durations || { ...DEFAULT_POMODORO_DURATIONS },
        longBreakInterval: nextState?.longBreakInterval ?? 4,
        autoSwitch: Boolean(nextState?.autoSwitch),
        soundEnabled:
          typeof nextState?.soundEnabled === "boolean"
            ? nextState.soundEnabled
            : true,
        sessions: Array.isArray(nextState?.sessions) ? nextState.sessions : [],
      };
      rawHydratePomodoro(normalized);
      if (!isRunning && !hasStarted) {
        setSecondsLeft((normalized.durations[mode] || 25) * 60);
      }
    },
    [hasStarted, isRunning, mode, rawHydratePomodoro],
  );

  const allTasks = useMemo(() => flattenTasks(groups), [groups]);

  const activeLinkedTask = useMemo(
    () =>
      allTasks.find((task) => String(task.id) === String(linkedTaskId)) || null,
    [allTasks, linkedTaskId],
  );

  useEffect(() => {
    latestStateRef.current = {
      mode,
      durations,
      autoSwitch,
      soundEnabled,
      notificationsEnabled,
      focusCycleCount,
      longBreakInterval,
      activeLinkedTask,
      isRunning,
      hasStarted,
    };
  }, [
    mode,
    durations,
    autoSwitch,
    soundEnabled,
    notificationsEnabled,
    focusCycleCount,
    longBreakInterval,
    activeLinkedTask,
    isRunning,
    hasStarted,
  ]);

  const completeActiveSession = useCallback(async () => {
    const current = latestStateRef.current;
    const finishedMode = current.mode;
    const durationMinutes = current.durations[finishedMode] || 1;
    const durationSeconds = durationMinutes * 60;

    let nextFocusCycles = current.focusCycleCount;
    let nextMode = "focus";
    if (finishedMode === "focus") {
      nextFocusCycles += 1;
      const interval = Math.max(2, Number(current.longBreakInterval) || 4);
      nextMode = nextFocusCycles % interval === 0 ? "longBreak" : "shortBreak";
      setFocusCycleCount(nextFocusCycles);
    }

    if (current.soundEnabled) {
      playCompletionChime();
    }
    if (current.notificationsEnabled) {
      showSessionNotification(finishedMode, nextMode);
    }

    const nextSeconds = (current.durations[nextMode] || 1) * 60;
    setMode(nextMode);
    setSecondsLeft(nextSeconds);

    if (current.autoSwitch) {
      targetEndTimeRef.current = Date.now() + nextSeconds * 1000;
      setIsRunning(true);
      setHasStarted(true);
    } else {
      targetEndTimeRef.current = null;
      setIsRunning(false);
      setHasStarted(false);
    }

    const sessionPayload = {
      id: `__optimistic_session_${++tempSeqRef.current}`,
      mode: finishedMode,
      durationMinutes,
      durationSeconds,
      taskId: current.activeLinkedTask?.id ?? null,
      taskTitle: current.activeLinkedTask?.title ?? "",
      completedAt: new Date().toISOString(),
      dateKey: getTodayDateKey(),
    };

    const { id: _tempId, ...repoPayload } = sessionPayload;
    void _tempId;

    await runOptimisticMutation({
      tracker,
      optimisticStore,
      lockKey: `pomodoro:addSession:${sessionPayload.id}`,
      entityKeys: ["pomodoro:session"],
      op: { type: "addSession", session: sessionPayload },
      execute: () => repository.addSession(repoPayload),
      getConfirmedValue: (nextSessions) => ({
        ...optimisticStore.confirmedRef.current,
        sessions: nextSessions,
      }),
      getTranslator: getTranslatorFn,
    });
  }, [getTranslatorFn, optimisticStore, repository, tracker]);

  useEffect(() => {
    if (!isRunning) {
      targetEndTimeRef.current = null;
      return;
    }

    if (!targetEndTimeRef.current) {
      targetEndTimeRef.current = Date.now() + secondsLeft * 1000;
    }

    const intervalId = window.setInterval(() => {
      if (!targetEndTimeRef.current) return;
      const remaining = Math.max(
        0,
        Math.ceil((targetEndTimeRef.current - Date.now()) / 1000),
      );
      if (remaining <= 0) {
        void completeActiveSession();
        return;
      }
      setSecondsLeft(remaining);
    }, 250);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [isRunning, secondsLeft, completeActiveSession]);

  const startOrResume = useCallback(() => {
    setSecondsLeft((prev) => {
      const next = prev > 0 ? prev : durations[mode] * 60;
      targetEndTimeRef.current = Date.now() + next * 1000;
      return next;
    });
    setHasStarted(true);
    setIsRunning(true);
  }, [durations, mode]);

  const pauseTimer = useCallback(() => {
    if (targetEndTimeRef.current) {
      const remaining = Math.max(
        0,
        Math.ceil((targetEndTimeRef.current - Date.now()) / 1000),
      );
      setSecondsLeft(remaining);
    }
    targetEndTimeRef.current = null;
    setIsRunning(false);
  }, []);

  const resetTimer = useCallback(() => {
    targetEndTimeRef.current = null;
    setIsRunning(false);
    setHasStarted(false);
    setSecondsLeft((durations[mode] || 1) * 60);
  }, [durations, mode]);

  const switchMode = useCallback(
    (nextMode) => {
      if (!DEFAULT_POMODORO_DURATIONS[nextMode]) return;
      targetEndTimeRef.current = null;
      setIsRunning(false);
      setHasStarted(false);
      setMode(nextMode);
      setSecondsLeft((durations[nextMode] || 1) * 60);
    },
    [durations],
  );

  const updateLongBreakInterval = useCallback(
    async (value) => {
      const outcome = await runOptimisticMutation({
        tracker,
        optimisticStore,
        lockKey: "pomodoro:interval",
        entityKeys: ["pomodoro:settings"],
        op: { type: "updateLongBreakInterval", value },
        execute: () => repository.updateLongBreakInterval(value),
        getConfirmedValue: (nextInterval) => ({
          ...optimisticStore.confirmedRef.current,
          longBreakInterval: nextInterval,
        }),
        getTranslator: getTranslatorFn,
      });
      return outcome.ok ? outcome.result : null;
    },
    [getTranslatorFn, optimisticStore, repository, tracker],
  );

  const updateDurations = useCallback(
    async (nextDurations) => {
      const prevModeSeconds =
        (optimisticStore.confirmedRef.current.durations[mode] || 1) * 60;
      const sanitizedPreview = sanitizeDurations(nextDurations);
      if (!isRunning && !hasStarted) {
        setSecondsLeft(sanitizedPreview[mode] * 60);
      }

      const outcome = await runOptimisticMutation({
        tracker,
        optimisticStore,
        lockKey: "pomodoro:durations",
        entityKeys: ["pomodoro:settings"],
        op: { type: "updateDurations", durations: nextDurations },
        execute: () => repository.updateDurations(nextDurations),
        getConfirmedValue: (savedDurations) => ({
          ...optimisticStore.confirmedRef.current,
          durations: savedDurations,
        }),
        onError: () => {
          const latest = latestStateRef.current;
          if (!latest?.isRunning && !latest?.hasStarted) {
            setSecondsLeft(prevModeSeconds);
          }
        },
        getTranslator: getTranslatorFn,
      });

      return outcome.ok ? outcome.result : null;
    },
    [
      getTranslatorFn,
      hasStarted,
      isRunning,
      mode,
      optimisticStore,
      repository,
      tracker,
    ],
  );

  const setAutoSwitch = useCallback(
    async (valueOrUpdater) => {
      const nextValue =
        typeof valueOrUpdater === "function"
          ? valueOrUpdater(autoSwitch)
          : valueOrUpdater;

      const outcome = await runOptimisticMutation({
        tracker,
        optimisticStore,
        lockKey: "pomodoro:autoSwitch",
        entityKeys: ["pomodoro:settings"],
        op: { type: "setAutoSwitch", value: nextValue },
        execute: () => repository.setAutoSwitch(nextValue),
        getConfirmedValue: (saved) => ({
          ...optimisticStore.confirmedRef.current,
          autoSwitch: saved,
        }),
        getTranslator: getTranslatorFn,
      });

      return outcome.ok ? outcome.result : null;
    },
    [autoSwitch, getTranslatorFn, optimisticStore, repository, tracker],
  );

  const setSoundEnabled = useCallback(
    async (valueOrUpdater) => {
      const nextValue =
        typeof valueOrUpdater === "function"
          ? valueOrUpdater(soundEnabled)
          : valueOrUpdater;

      const outcome = await runOptimisticMutation({
        tracker,
        optimisticStore,
        lockKey: "pomodoro:sound",
        entityKeys: ["pomodoro:settings"],
        op: { type: "setSoundEnabled", value: nextValue },
        execute: () => repository.setSoundEnabled(nextValue),
        getConfirmedValue: (saved) => ({
          ...optimisticStore.confirmedRef.current,
          soundEnabled: saved,
        }),
        getTranslator: getTranslatorFn,
      });

      return outcome.ok ? outcome.result : null;
    },
    [getTranslatorFn, optimisticStore, repository, soundEnabled, tracker],
  );

  const toggleNotifications = useCallback(async () => {
    if (notificationsEnabled) {
      setNotificationsEnabled(false);
      return { enabled: false, permission: "disabled" };
    }

    if (typeof window === "undefined" || !("Notification" in window)) {
      return { enabled: false, permission: "unsupported" };
    }

    if (Notification.permission === "granted") {
      setNotificationsEnabled(true);
      return { enabled: true, permission: "granted" };
    }

    if (Notification.permission === "denied") {
      return { enabled: false, permission: "denied" };
    }

    try {
      const result = await Notification.requestPermission();
      if (result === "granted") {
        setNotificationsEnabled(true);
        return { enabled: true, permission: "granted" };
      }
      return { enabled: false, permission: result };
    } catch {
      return { enabled: false, permission: "denied" };
    }
  }, [notificationsEnabled]);

  const pomodoroStats = useMemo(() => {
    const focusSessions = sessions.filter((s) => s.mode === "focus");
    const totalFocusSeconds = focusSessions.reduce(
      (sum, item) => sum + (item.durationSeconds || 0),
      0,
    );
    const todayKey = getTodayDateKey();
    const todayFocusSessions = focusSessions.filter(
      (s) => s.dateKey === todayKey,
    );
    const todayFocusSeconds = todayFocusSessions.reduce(
      (sum, item) => sum + (item.durationSeconds || 0),
      0,
    );

    return {
      totalFocusSessions: focusSessions.length,
      totalFocusMinutes: Math.round(totalFocusSeconds / 60),
      totalFocusSeconds,
      todayFocusSessions: todayFocusSessions.length,
      todayFocusMinutes: Math.round(todayFocusSeconds / 60),
    };
  }, [sessions]);

  return {
    durations,
    mode,
    secondsLeft,
    totalModeSeconds: (durations[mode] || 1) * 60,
    isRunning,
    hasStarted,
    autoSwitch,
    setAutoSwitch,
    soundEnabled,
    setSoundEnabled,
    notificationsEnabled,
    toggleNotifications,
    linkedTaskId,
    setLinkedTaskId,
    activeLinkedTask,
    sessions,
    focusCycleCount,
    longBreakInterval,
    pomodoroStats,
    hydratePomodoroState,
    startOrResume,
    pauseTimer,
    resetTimer,
    switchMode,
    updateDurations,
    updateLongBreakInterval,
    completeActiveSession,
  };
};

export default usePomodoroLogic;
