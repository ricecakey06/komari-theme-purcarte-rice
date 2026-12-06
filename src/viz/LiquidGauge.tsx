import { useId } from "react";
import type { ReactNode } from "react";
import { cn } from "@/utils";
import { GaugeReading } from "./RingGauge";
import { meterProps, usageLevel } from "./helpers";

const crests = (start: number, count: number, height: number) =>
  `M${start} 0q12.5 ${-height} 25 0${"t25 0".repeat(count - 1)}V120H${start}Z`;
const FRONT = crests(0, 8, 5);
const BACK = crests(-12, 9, 7);

interface LiquidGaugeProps {
  value: number | null | undefined;
  label: string;
  size?: number;
  caption?: ReactNode;
  className?: string;
}

/** Liquid sphere whose water level equals the usage percentage, with dual animated wave crests. */
export function LiquidGauge({
  value,
  label,
  size = 116,
  caption,
  className,
}: LiquidGaugeProps) {
  const id = useId();
  const surface = 96 - Math.min(100, Math.max(0, value ?? 0)) * 0.92;
  return (
    <div
      className={cn("gauge viz", className)}
      data-level={usageLevel(value)}
      style={{ width: size, height: size }}
      {...meterProps(label, value)}
    >
      <svg className="liquid" viewBox="0 0 100 100" aria-hidden="true">
        <defs>
          <clipPath id={`${id}clip`}>
            <circle cx="50" cy="50" r="46" />
          </clipPath>
          <linearGradient id={`${id}rim`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.92" />
            <stop offset="0.3" stopColor="#fff" stopOpacity="0.2" />
            <stop offset="0.7" stopColor="#fff" stopOpacity="0.1" />
            <stop offset="1" stopColor="#fff" stopOpacity="0.62" />
          </linearGradient>
          <radialGradient id={`${id}sheen`} cx="32%" cy="24%" r="52%">
            <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
            <stop offset="0.55" stopColor="#fff" stopOpacity="0.06" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="46" style={{ fill: "var(--tg-well)" }} />
        <g clipPath={`url(#${id}clip)`}>
          {value != null && (
            <g
              className="liquid-water"
              opacity="0.64"
              style={{ transform: `translateY(${surface}px)` }}
            >
              <path className="liquid-wave" data-back="" d={BACK} />
              <path className="liquid-wave" d={FRONT} />
            </g>
          )}
          <circle cx="50" cy="50" r="46" fill={`url(#${id}sheen)`} />
        </g>
        <circle
          className="gauge-track"
          cx="50"
          cy="50"
          r="47"
          fill="none"
          strokeWidth="1.5"
        />
        <circle
          cx="50"
          cy="50"
          r="47"
          fill="none"
          stroke={`url(#${id}rim)`}
          strokeWidth="1.5"
        />
      </svg>
      <GaugeReading value={value} size={size} caption={caption} />
    </div>
  );
}
