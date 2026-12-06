import { usageLevel } from "@/viz/helpers";
import { cn } from "@/utils";

export const ProgressBar = ({
  value,
  h = "h-2",
  className,
}: {
  value: number;
  h?: string;
  className?: string;
}) => {
  const clampedValue = Math.max(0, Math.min(100, value));
  const level = usageLevel(clampedValue);

  return (
    <div className={cn("tg-meter viz", h)} data-level={level}>
      <div
        className={cn("tg-meter-fill", className)}
        style={{ width: `${clampedValue}%` }}
      />
    </div>
  );
};
