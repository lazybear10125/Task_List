import { useCallback, useMemo, useRef, useState } from "react";

export const useMutationTracker = () => {
  const countsRef = useRef(new Map());
  const actionLocksRef = useRef(new Set());
  const deletingEntitiesRef = useRef(new Set());

  const [mutatingIds, setMutatingIds] = useState([]);
  const [pendingActionKeys, setPendingActionKeys] = useState([]);

  const syncStates = useCallback(() => {
    setMutatingIds(Array.from(countsRef.current.keys()));
    setPendingActionKeys(Array.from(actionLocksRef.current));
  }, []);

  const acquireMutation = useCallback(
    ({ lockKey = null, entityKeys = [], isDelete = false } = {}) => {
      if (lockKey && actionLocksRef.current.has(lockKey)) {
        return false;
      }

      const normalizedKeys = entityKeys.filter(Boolean);
      if (normalizedKeys.some((key) => deletingEntitiesRef.current.has(key))) {
        return false;
      }

      if (lockKey) {
        actionLocksRef.current.add(lockKey);
      }

      for (const key of normalizedKeys) {
        countsRef.current.set(key, (countsRef.current.get(key) || 0) + 1);
        if (isDelete) {
          deletingEntitiesRef.current.add(key);
        }
      }

      syncStates();
      return true;
    },
    [syncStates],
  );

  const releaseMutation = useCallback(
    ({ lockKey = null, entityKeys = [], isDelete = false } = {}) => {
      if (lockKey) {
        actionLocksRef.current.delete(lockKey);
      }

      const normalizedKeys = entityKeys.filter(Boolean);
      for (const key of normalizedKeys) {
        const nextCount = (countsRef.current.get(key) || 0) - 1;
        if (nextCount <= 0) {
          countsRef.current.delete(key);
        } else {
          countsRef.current.set(key, nextCount);
        }
        if (isDelete) {
          deletingEntitiesRef.current.delete(key);
        }
      }

      syncStates();
    },
    [syncStates],
  );

  const mutatingIdSet = useMemo(() => new Set(mutatingIds), [mutatingIds]);
  const pendingActionSet = useMemo(
    () => new Set(pendingActionKeys),
    [pendingActionKeys],
  );

  const isMutating = useCallback(
    (keyOrKeys) => {
      if (Array.isArray(keyOrKeys)) {
        return keyOrKeys.some((key) => mutatingIdSet.has(key));
      }
      return Boolean(keyOrKeys && mutatingIdSet.has(keyOrKeys));
    },
    [mutatingIdSet],
  );

  const isActionPending = useCallback(
    (lockKey) => Boolean(lockKey && pendingActionSet.has(lockKey)),
    [pendingActionSet],
  );

  return useMemo(
    () => ({
      mutatingIds,
      pendingActionKeys,
      hasPendingMutations: mutatingIds.length > 0,
      acquireMutation,
      releaseMutation,
      isMutating,
      isActionPending,
    }),
    [
      mutatingIds,
      pendingActionKeys,
      acquireMutation,
      releaseMutation,
      isMutating,
      isActionPending,
    ],
  );
};

export default useMutationTracker;
