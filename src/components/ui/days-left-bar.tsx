import { cn } from "@/utils";

export type DaysLeftStatus = "none" | "expired" | "longTerm" | "normal";

interface DaysLeftBarProps {
  status: DaysLeftStatus;
  percentage: number;
  text: string | null;
  label?: string;
  h?: string;
  className?: string;
}

export const DaysLeftBar = ({
  status,
  percentage,
  text,
  label,
  h = "h-1.5",
  className,
}: DaysLeftBarProps) => {
  const clampedValue = Math.max(0, Math.min(100, percentage));
  const level =
    status === "expired"
      ? "bad"
      : clampedValue <= 30
      ? "bad"
      : clampedValue <= 60
      ? "warn"
      : "ok";

  return (
    <div className={cn("flex flex-col gap-1 w-full", className)}>
      <div className="flex items-center justify-between gap-2 text-xs leading-none">
        {label && <span className="opacity-70 truncate">{label}</span>}
        {text && (
          <span
            className={cn(
              "num shrink-0 text-right",
              status === "expired" ? "font-semibold" : "opacity-85"
            )}
            style={
              status === "expired" ? { color: "var(--tg-bad)" } : undefined
            }
          >
            {text}
          </span>
        )}
      </div>
      {status !== "none" && (
        <div className={cn("tg-meter viz", h)} data-level={level}>
          <div
            className="tg-meter-fill"
            style={{ width: `${status === "expired" ? 0 : clampedValue}%` }}
          />
        </div>
      )}
    </div>
  );
};
