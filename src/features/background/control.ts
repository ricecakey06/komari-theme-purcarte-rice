import { useSyncExternalStore } from "react";

export interface BackgroundControlState {
  reload: number;
  reloadToken: string | null;
  loading: boolean;
  uiHidden: boolean;
  scrollTop: number;
}

const initial: BackgroundControlState = {
  reload: 0,
  reloadToken: null,
  loading: false,
  uiHidden: false,
  scrollTop: 0,
};

let state: BackgroundControlState = initial;
const listeners = new Set<() => void>();
let scrollToTopHandler: (() => void) | null = null;

function emit(next: BackgroundControlState) {
  state = next;
  listeners.forEach((listener) => listener());
}

/** Triggers an immediate fetch of a fresh image from the configured random image API. */
export function refreshBackground() {
  const reload = state.reload + 1;
  const reloadToken = `${Date.now().toString(36)}-${reload}`;
  emit({ ...state, reload, reloadToken });
}

export function setBackgroundLoading(loading: boolean) {
  if (state.loading !== loading) emit({ ...state, loading });
}

export function setUiHidden(uiHidden: boolean) {
  if (state.uiHidden !== uiHidden) emit({ ...state, uiHidden });
}

export function setScrollOffset(scrollTop: number) {
  const edgeChanged = (state.scrollTop > 16) !== (scrollTop > 16);
  const topChanged = (state.scrollTop > 320) !== (scrollTop > 320);
  if (edgeChanged || topChanged) {
    emit({ ...state, scrollTop });
  }
}

export function registerScrollToTop(handler: (() => void) | null) {
  scrollToTopHandler = handler;
}

export function triggerScrollToTop(smooth: boolean) {
  if (scrollToTopHandler) {
    scrollToTopHandler();
    return;
  }
  window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
}

export function resetBackgroundControl() {
  emit(initial);
}

export const useBackgroundControl = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state
  );
