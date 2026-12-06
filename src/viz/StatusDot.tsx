import { cn } from "@/utils";

export type DotTone = "ok" | "warn" | "bad" | "idle";

export function StatusDot({
  tone,
  pulse = false,
  size,
  className,
}: {
  tone: DotTone;
  pulse?: boolean;
  size?: "sm";
  className?: string;
}) {
  return (
    <span
      className={cn("status-dot", className)}
      data-tone={tone}
      data-pulse={pulse ? "" : undefined}
      data-size={size}
      aria-hidden="true"
    />
  );
}

export function Swatch({
  tone,
}: {
  tone: "ok" | "warn" | "bad" | "sky" | "violet";
}) {
  return (
    <span
      className="swatch"
      style={{ background: `var(--tg-${tone})` }}
      aria-hidden="true"
    />
  );
}
