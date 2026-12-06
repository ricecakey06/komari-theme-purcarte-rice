import { useEffect, useRef, useState } from "react";
import { motionEnabled } from "@/glass/tier";

const DURATION = 400;

export function AnimatedNumber({
  value,
  decimals = 0,
}: {
  value: number | null | undefined;
  decimals?: number;
}) {
  const [shown, setShown] = useState(value ?? null);
  const shownRef = useRef(shown);

  useEffect(() => {
    shownRef.current = shown;
  }, [shown]);

  useEffect(() => {
    if (value == null) {
      setShown(null);
      return;
    }
    const start = shownRef.current;
    if (start == null || !motionEnabled() || Math.abs(value - start) < 0.05) {
      setShown(value);
      return;
    }
    let frame = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - t0) / DURATION);
      const eased = 1 - Math.pow(1 - progress, 3);
      setShown(start + (value - start) * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  if (shown == null || !Number.isFinite(shown)) return <>—</>;
  return <span className="num">{shown.toFixed(decimals)}</span>;
}
