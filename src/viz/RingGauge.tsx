import type { ReactNode } from "react";
import { cn } from "@/utils";
import { AnimatedNumber } from "./AnimatedNumber";
import { meterProps, usageLevel } from "./helpers";

interface GaugeProps {
  value: number | null | undefined;
  label: string;
  size?: number;
  caption?: ReactNode;
  className?: string;
}

export function GaugeReading({
  value,
  size,
  caption,
}: Pick<GaugeProps, "value" | "caption"> & { size: number }) {
  return (
    <div className="gauge-center" style={{ textShadow: "var(--text-halo)" }}>
      <div className="font-semibold" style={{ fontSize: size * 0.24 }}>
        <AnimatedNumber value={value} />
        {value != null && (
          <span
            className="ml-0.5 font-medium opacity-75"
            style={{ fontSize: size * 0.12 }}
          >
            %
          </span>
        )}
      </div>
      {caption && (
        <div
          className="mt-1 opacity-75"
          style={{ fontSize: Math.max(11, size * 0.1) }}
        >
          {caption}
        </div>
      )}
    </div>
  );
}

/** Ring or arc gauge for usage percentage. */
export function RingGauge({
  value,
  label,
  size = 116,
  caption,
  className,
  sweep = 360,
  stroke = size * 0.085,
}: GaugeProps & { sweep?: number; stroke?: number }) {
  const center = size / 2;
  const radius = center - stroke / 2 - 1;
  const circumference = 2 * Math.PI * radius;
  const arc = (circumference * sweep) / 360;
  const filled =
    value == null ? 0 : (arc * Math.min(100, Math.max(0, value))) / 100;
  const ring = {
    cx: center,
    cy: center,
    r: radius,
    fill: "none",
    strokeWidth: stroke,
    strokeLinecap: "round",
  } as const;
  return (
    <div
      className={cn("gauge viz", className)}
      data-level={usageLevel(value)}
      style={{ width: size, height: size }}
      {...meterProps(label, value)}
    >
      <svg viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <g
          transform={`rotate(${
            sweep === 360 ? -90 : 90 + (360 - sweep) / 2
          } ${center} ${center})`}
        >
          <circle
            className="gauge-track"
            {...ring}
            strokeDasharray={`${arc} ${circumference}`}
          />
          <circle
            className="gauge-arc"
            {...ring}
            strokeDasharray={`${filled} ${circumference}`}
            opacity={filled > 0.5 ? 1 : 0}
          />
        </g>
      </svg>
      <GaugeReading value={value} size={size} caption={caption} />
    </div>
  );
}
