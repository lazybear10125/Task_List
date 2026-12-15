import { useCallback, useEffect, useRef, useState } from "react";

import { showErrorAlert } from "../sweetalert";
import { formatUserError } from "../utils/error-mapper";

export const useLatestRef = (value) => {
  const ref = useRef(value);
  useEffect(() => {
    ref.current = value;
  }, [value]);
  return ref;
};

export const useOptimisticState = (initialValue, applyOp) => {
  const confirmedRef = useRef(initialValue);
  const pendingOpsRef = useRef([]);
  const opSeqRef = useRef(0);
  const applyOpRef = useRef(applyOp);

  useEffect(() => {
    applyOpRef.current = applyOp;
  }, [applyOp]);

  const [state, setState] = useState(initialValue);

  const recompute = useCallback(() => {
    let next = confirmedRef.current;
    for (const op of pendingOpsRef.current) {
      next = applyOpRef.current(next, op);
    }
    setState(next);
    return next;
  }, []);

  const hydrate = useCallback((value) => {
    confirmedRef.current = value;
    pendingOpsRef.current = [];
    setState(value);
  }, []);

  const enqueueOptimisticOp = useCallback(
    (opPayload) => {
      const opId = ++opSeqRef.current;
      const op = { ...opPayload, opId };
      pendingOpsRef.current = [...pendingOpsRef.current, op];
      recompute();
      return opId;
    },
    [recompute],
  );

  const resolveOptimisticOp = useCallback(
    (opId, nextConfirmedValue) => {
      pendingOpsRef.current = pendingOpsRef.current.filter(
        (item) => item.opId !== opId,
      );
      if (nextConfirmedValue !== undefined) {
        confirmedRef.current = nextConfirmedValue;
      }
      return recompute();
    },
    [recompute],
  );

  const rollbackOptimisticOp = useCallback(
    (opId) => {
      pendingOpsRef.current = pendingOpsRef.current.filter(
        (item) => item.opId !== opId,
      );
      return recompute();
    },
    [recompute],
  );

  const setDirectState = useCallback((updater) => {
    setState((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      confirmedRef.current = next;
      pendingOpsRef.current = [];
      return next;
    });
  }, []);

  return {
    state,
    confirmedRef,
    pendingOpsRef,
    hydrate,
    enqueueOptimisticOp,
    resolveOptimisticOp,
    rollbackOptimisticOp,
    setDirectState,
  };
};

export const runOptimisticMutation = async ({
  tracker,
  optimisticStore,
  lockKey = null,
  entityKeys = [],
  isDelete = false,
  op = null,
  execute,
  getConfirmedValue,
  isResultValid,
  onInvalidResult,
  onSuccess,
  onError,
  getTranslator,
  suppressErrorAlert = false,
}) => {
  if (!tracker.acquireMutation({ lockKey, entityKeys, isDelete })) {
    return { skipped: true, ok: false };
  }

  const opId = op ? optimisticStore.enqueueOptimisticOp(op) : null;

  try {
    const result = await execute();
    if (isResultValid && !isResultValid(result)) {
      if (opId !== null) {
        optimisticStore.rollbackOptimisticOp(opId);
      }
      if (onInvalidResult) {
        await onInvalidResult(result);
      }
      return { skipped: false, ok: false, result };
    }

    const nextConfirmed = getConfirmedValue ? getConfirmedValue(result) : result;
    if (opId !== null) {
      optimisticStore.resolveOptimisticOp(opId, nextConfirmed);
    }
    if (onSuccess) {
      await onSuccess(result);
    }
    return { skipped: false, ok: true, result };
  } catch (error) {
    if (opId !== null) {
      optimisticStore.rollbackOptimisticOp(opId);
    }
    const translator = typeof getTranslator === "function" ? getTranslator() : null;
    if (!suppressErrorAlert && translator) {
      const { title, message } = formatUserError(error, translator);
      showErrorAlert(title, message);
    }
    if (onError) {
      await onError(error);
    }
    return { skipped: false, ok: false, error };
  } finally {
    tracker.releaseMutation({ lockKey, entityKeys, isDelete });
  }
};

export default useOptimisticState;
