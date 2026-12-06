import { useSyncExternalStore } from "react";

export type FontLoadPhase = "idle" | "loading" | "ready" | "fallback";

export interface FontLoadStatus {
  phase: FontLoadPhase;
  activeSources: string[];
  fontFamily: string;
}

let state: FontLoadStatus = {
  phase: "idle",
  activeSources: [],
  fontFamily: "",
};

const listeners = new Set<() => void>();

export function setFontLoadStatus(next: FontLoadStatus) {
  if (
    state.phase === next.phase &&
    state.fontFamily === next.fontFamily &&
    state.activeSources.join("|") === next.activeSources.join("|")
  ) {
    return;
  }
  state = next;
  listeners.forEach((listener) => listener());
}

export const useFontLoadStatus = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state
  );
