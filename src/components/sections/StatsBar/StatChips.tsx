import { memo, useEffect, useState } from "react";
import { Clock } from "lucide-react";
import { cn } from "@/utils";
import { useLocale } from "@/config/hooks";
import { Card } from "@/components/ui/card";

const WEEKDAYS = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

function formatDateLine(date: Date) {
  const month = date.getMonth() + 1;
  const day = String(date.getDate()).padStart(2, "0");
  return `${month}月${day}日 · ${WEEKDAYS[date.getDay()]}`;
}

export const StatChip = memo(
  ({
    label,
    lines,
    isLabelVertical,
    textLeft,
  }: {
    label: string;
    lines: string[];
    isLabelVertical?: boolean;
    isInHeader?: boolean;
    isMobile?: boolean;
    textLeft?: boolean;
  }) => {
    return (
      <div
        className={cn(
          "num flex shrink-0 items-center gap-1 px-2 py-0.5 text-center",
          isLabelVertical ? "flex-row" : "flex-col"
        )}
      >
        <div
          className="text-[11px] opacity-60 tracking-wide"
          style={isLabelVertical ? { writingMode: "vertical-rl" } : undefined}
        >
          {label}
        </div>
        <div
          className={cn(
            "text-xs font-semibold leading-tight",
            textLeft && "text-left"
          )}
        >
          {lines.map((line, index) => (
            <div key={index}>{line}</div>
          ))}
        </div>
      </div>
    );
  }
);

export const CurrentTimeChip = memo(
  ({
    isInHeader,
    isMobile,
    variant = "card",
  }: {
    isInHeader?: boolean;
    isMobile: boolean;
    variant?: "card" | "bubble";
  }) => {
    const [time, setTime] = useState(() => new Date());
    const { t } = useLocale();

    useEffect(() => {
      const timer = setInterval(() => setTime(new Date()), 1000);
      return () => clearInterval(timer);
    }, []);

    if (isInHeader) {
      return (
        <StatChip
          key="currentTime"
          label={t("statsBar.currentTime")}
          lines={[time.toLocaleTimeString([], { hour12: false })]}
          isInHeader={true}
          isMobile={isMobile}
        />
      );
    }

    if (variant === "bubble") {
      return (
        <div className="num flex min-w-0 flex-col justify-between gap-1.5">
          <div className="flex items-center gap-1.5 text-xs opacity-70">
            <Clock size={13} className="shrink-0 opacity-80" aria-hidden="true" />
            <span className="truncate">{t("statsBar.currentTime")}</span>
          </div>
          <div className="text-lg @[1180px]:text-xl font-semibold tracking-tight leading-none">
            {time.toLocaleTimeString([], { hour12: false })}
          </div>
          <div className="text-[11px] opacity-60 leading-none truncate">
            {formatDateLine(time)}
          </div>
        </div>
      );
    }

    return (
      <Card
        data-interactive=""
        className="num flex min-w-0 flex-col justify-between gap-2 px-4 py-3.5"
      >
        <div className="flex items-center gap-1.5 text-xs opacity-70">
          <Clock size={13} className="shrink-0 opacity-80" aria-hidden="true" />
          <span className="truncate">{t("statsBar.currentTime")}</span>
        </div>
        <div className="text-xl sm:text-2xl font-semibold tracking-tight leading-none">
          {time.toLocaleTimeString([], { hour12: false })}
        </div>
        <div className="text-xs opacity-60 leading-none">
          {formatDateLine(time)}
        </div>
      </Card>
    );
  }
);
