"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

type UiModeContextValue = {
  scaffolding: boolean;
  toggleScaffolding: () => void;
  signalOnly: boolean;
  setSignalOnly: (next: boolean) => void;
};

const UiModeContext = createContext<UiModeContextValue>({
  scaffolding: true,
  toggleScaffolding: () => {},
  signalOnly: false,
  setSignalOnly: () => {},
});

const STORAGE_KEY_SCAFF = "shreve:scaffolding";
const STORAGE_KEY_SIGNAL = "shreve:signal-only";

export function UiModeProvider({ children }: { children: ReactNode }) {
  const [scaffolding, setScaffolding] = useState(true);
  const [signalOnly, setSignalOnlyState] = useState(false);

  useEffect(() => {
    try {
      const savedScaff = window.localStorage.getItem(STORAGE_KEY_SCAFF);
      const savedSignal = window.localStorage.getItem(STORAGE_KEY_SIGNAL);
      if (savedScaff === "0" || savedSignal === "1") {
        const timer = window.setTimeout(() => {
          if (savedScaff === "0") setScaffolding(false);
          if (savedSignal === "1") setSignalOnlyState(true);
        }, 0);
        return () => window.clearTimeout(timer);
      }
    } catch {
      // Ignore storage access errors in restricted webviews.
    }
  }, []);

  const toggleScaffolding = useCallback(() => {
    setScaffolding((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(STORAGE_KEY_SCAFF, next ? "1" : "0");
      } catch {
        // Ignore storage write failures.
      }
      return next;
    });
  }, []);

  const setSignalOnly = useCallback((next: boolean) => {
    setSignalOnlyState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY_SIGNAL, next ? "1" : "0");
    } catch {
      // Ignore storage write failures.
    }
  }, []);

  return (
    <UiModeContext.Provider
      value={{ scaffolding, toggleScaffolding, signalOnly, setSignalOnly }}
    >
      {children}
    </UiModeContext.Provider>
  );
}

export const useUiMode = () => useContext(UiModeContext);
