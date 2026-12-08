import { useEffect, useMemo, useRef, useState } from "react";

/** Computes how many items should render in the initial above-the-fold batch. */
export function computeInitialVisibleCount(
  total: number,
  initialCount: number
): number {
  const safeTotal = Math.max(0, Math.floor(total));
  const safeInitial = Math.max(1, Math.floor(initialCount));
  return Math.min(safeTotal, safeInitial);
}

/** Advances the visible item count by one batch without exceeding the total item count. */
export function computeNextVisibleCount(
  current: number,
  total: number,
  batchSize: number
): number {
  const safeTotal = Math.max(0, Math.floor(total));
  const safeBatch = Math.max(1, Math.floor(batchSize));
  return Math.min(safeTotal, Math.max(0, Math.floor(current)) + safeBatch);
}

/**
 * Walks up from `element` to locate the nearest scrollable vertical container
 * (such as Radix ScrollArea's viewport) so IntersectionObserver rootMargin
 * triggers ahead of scrolling inside custom scroll containers.
 */
export function findScrollRoot(element: HTMLElement | null): HTMLElement | null {
  if (!element || typeof window === "undefined") return null;
  let current = element.parentElement;
  while (current && current !== document.body && current !== document.documentElement) {
    const style = window.getComputedStyle(current);
    const overflowY = style.overflowY;
    if (overflowY === "auto" || overflowY === "scroll" || overflowY === "overlay") {
      return current;
    }
    current = current.parentElement;
  }
  return null;
}

interface UseInViewportOptions {
  rootMargin?: string;
  disabled?: boolean;
}

/**
 * Latches `inView = true` once the observed element approaches the active scroll
 * container (or browser viewport). Never flips back to `false` after revealing.
 */
export function useInViewport<T extends HTMLElement = HTMLDivElement>({
  rootMargin = "320px 0px",
  disabled = false,
}: UseInViewportOptions = {}) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState<boolean>(
    () => disabled || typeof IntersectionObserver === "undefined"
  );

  useEffect(() => {
    if (disabled) {
      setInView(true);
      return;
    }
    if (inView) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const target = ref.current;
    if (!target) return;

    const root = findScrollRoot(target);
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { root, rootMargin }
    );
    observer.observe(target);

    return () => observer.disconnect();
  }, [disabled, inView, rootMargin]);

  return { ref, inView };
}

interface UseProgressiveListOptions {
  initialCount?: number;
  batchSize?: number;
  rootMargin?: string;
  resetKey?: string;
}

/**
 * Progressively mounts large node lists in batches as the scroll sentinel enters
 * within `rootMargin` of the active scroll viewport. Small lists (<= initialCount)
 * render completely on frame 0 with zero sentinel overhead.
 */
export function useProgressiveList<T>(
  items: readonly T[],
  {
    initialCount = 16,
    batchSize = 12,
    rootMargin = "480px 0px",
    resetKey = "",
  }: UseProgressiveListOptions = {}
) {
  const [visibleCount, setVisibleCount] = useState(() =>
    computeInitialVisibleCount(items.length, initialCount)
  );
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const prevResetKeyRef = useRef(resetKey);

  useEffect(() => {
    if (prevResetKeyRef.current !== resetKey) {
      prevResetKeyRef.current = resetKey;
      setVisibleCount(computeInitialVisibleCount(items.length, initialCount));
      return;
    }
    setVisibleCount((current) => {
      if (items.length <= initialCount) return items.length;
      if (current < initialCount) {
        return computeInitialVisibleCount(items.length, initialCount);
      }
      return Math.min(current, items.length);
    });
  }, [items.length, initialCount, resetKey]);

  const effectiveCount =
    items.length <= initialCount
      ? items.length
      : Math.min(items.length, Math.max(initialCount, visibleCount));
  const hasMore = effectiveCount < items.length;

  useEffect(() => {
    if (!hasMore) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisibleCount(items.length);
      return;
    }
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const root = findScrollRoot(sentinel);
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          setVisibleCount((current) =>
            computeNextVisibleCount(current, items.length, batchSize)
          );
        }
      },
      { root, rootMargin }
    );
    observer.observe(sentinel);

    return () => observer.disconnect();
  }, [hasMore, effectiveCount, items.length, batchSize, rootMargin]);

  const visibleItems = useMemo(
    () => (hasMore ? items.slice(0, effectiveCount) : items),
    [items, hasMore, effectiveCount]
  );

  return { visibleItems, hasMore, sentinelRef };
}

/**
 * Defers purely decorative non-critical effects (such as ambient canvas particles)
 * until the browser is idle after initial paint.
 */
export function useIdleReady(enabled: boolean, timeoutMs = 200): boolean {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!enabled) {
      setReady(false);
      return;
    }
    if (ready) return;

    const win = window as Window & {
      requestIdleCallback?: (
        cb: () => void,
        options?: { timeout: number }
      ) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === "function") {
      const id = win.requestIdleCallback(() => setReady(true), {
        timeout: timeoutMs,
      });
      return () => win.cancelIdleCallback?.(id);
    }

    const timer = window.setTimeout(() => setReady(true), Math.min(80, timeoutMs));
    return () => window.clearTimeout(timer);
  }, [enabled, ready, timeoutMs]);

  return enabled && ready;
}
