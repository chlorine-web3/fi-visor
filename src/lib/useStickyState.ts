"use client";

import { useCallback, useState, useSyncExternalStore, type Dispatch, type SetStateAction } from "react";

/**
 * State shared by every mounted copy of a tool for the life of the browser tab.
 *
 * Switching language moves to a sibling route (/en/startup → /id/startup). Next keeps
 * recently visited routes alive but hidden, so the same tool can be mounted twice;
 * keeping the value outside React means both copies always show the same figures and
 * nothing the visitor typed is lost. Nothing is written to storage, and the store is
 * only touched in the browser (the server renders the initial value), so a full
 * reload starts from the defaults.
 */
const store = new Map<string, unknown>();
const listeners = new Map<string, Set<() => void>>();

function subscribe(key: string, cb: () => void) {
  let set = listeners.get(key);
  if (!set) listeners.set(key, (set = new Set()));
  set.add(cb);
  return () => set.delete(cb);
}

export function useStickyState<T>(key: string, initial: () => T): [T, Dispatch<SetStateAction<T>>] {
  const [serverValue] = useState(initial);

  const getSnapshot = useCallback((): T => {
    if (!store.has(key)) store.set(key, serverValue);
    return store.get(key) as T;
  }, [key, serverValue]);

  const value = useSyncExternalStore(
    useCallback((cb: () => void) => subscribe(key, cb), [key]),
    getSnapshot,
    () => serverValue,
  );

  const setValue = useCallback<Dispatch<SetStateAction<T>>>(
    (action) => {
      const prev = getSnapshot();
      const next = typeof action === "function" ? (action as (p: T) => T)(prev) : action;
      if (Object.is(next, prev)) return;
      store.set(key, next);
      listeners.get(key)?.forEach((l) => l());
    },
    [key, getSnapshot],
  );

  return [value, setValue];
}
