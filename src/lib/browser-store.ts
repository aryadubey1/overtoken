"use client";

import { useSyncExternalStore } from "react";

/**
 * A value kept in localStorage. The server always renders `fallback`, then the
 * browser swaps in what was saved. If storage is blocked it lives in memory.
 */
export function createBrowserStore<Value>(
  key: string,
  fallback: Value,
  isValid: (value: unknown) => value is Value,
) {
  const listeners = new Set<() => void>();
  let current: Value | undefined;

  function read(): Value {
    if (current === undefined) {
      current = fallback;
      try {
        const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "null");
        if (isValid(saved)) current = saved;
      } catch {
        // Blocked or damaged storage: start from the fallback.
      }
    }
    return current;
  }

  function write(value: Value): void {
    current = value;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Full or blocked storage: the form still works until the tab closes.
    }
    listeners.forEach((listener) => listener());
  }

  function subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  const useValue = () => useSyncExternalStore(subscribe, read, () => fallback);
  return { read, write, useValue };
}
