import type { ReactNode } from "react";
import { useInViewport } from "@/hooks/useLazyLoad";

interface LazyViewportProps {
  children: ReactNode;
  fallback?: ReactNode;
  rootMargin?: string;
  minHeight?: number | string;
  className?: string;
  disabled?: boolean;
}

/**
 * Defers mounting heavy below-the-fold subtrees (such as charts) until they
 * approach the active scroll container, avoiding unneeded bundle & API fetches.
 */
export function LazyViewport({
  children,
  fallback = null,
  rootMargin = "320px 0px",
  minHeight,
  className,
  disabled = false,
}: LazyViewportProps) {
  const { ref, inView } = useInViewport<HTMLDivElement>({
    rootMargin,
    disabled,
  });

  if (inView) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div
      ref={ref}
      className={className}
      style={minHeight !== undefined ? { minHeight } : undefined}
    >
      {fallback}
    </div>
  );
}
