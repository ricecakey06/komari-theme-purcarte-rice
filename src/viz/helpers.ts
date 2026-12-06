export type UsageLevel = "ok" | "warn" | "bad" | "none";

export function usageLevel(value: number | null | undefined): UsageLevel {
  if (value == null || !Number.isFinite(value)) return "none";
  if (value >= 90) return "bad";
  if (value >= 70) return "warn";
  return "ok";
}

export const meterProps = (
  label: string,
  value: number | null | undefined
) =>
  ({
    role: "meter",
    "aria-label": label,
    "aria-valuemin": 0,
    "aria-valuemax": 100,
    "aria-valuenow": value == null ? undefined : Math.round(value),
    "aria-valuetext": value == null ? "暂无数据" : `${Math.round(value)}%`,
  }) as const;
