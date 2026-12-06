import { memo } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Settings2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import type { DisplayOptions, StatsBarProps } from "./types";
import type { StatsBarStyle } from "@/config/default";
import { useLocale } from "@/config/hooks";

export const StatsToggleMenu = memo(
  ({
    displayOptions,
    setDisplayOptions,
    statsBarStyle,
    setStatsBarStyle,
    hideStyleToggle = false,
  }: Pick<
    StatsBarProps,
    "displayOptions" | "setDisplayOptions" | "statsBarStyle" | "setStatsBarStyle"
  > & {
    hideStyleToggle?: boolean;
  }) => {
    const { t } = useLocale();
    const styleOptions: { value: StatsBarStyle; label: string }[] = [
      { value: "bento", label: t("statsBar.styleBento") },
      { value: "bubble", label: t("statsBar.styleBubble") },
    ];

    return (
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="tg-btn shrink-0"
            data-size="small"
            data-icon=""
            aria-label={t("statsBar.displayOptionsTitle")}
            title={t("statsBar.displayOptionsTitle")}
          >
            <Settings2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-[12.5rem]">
          {!hideStyleToggle && setStatsBarStyle && statsBarStyle && (
            <>
              <DropdownMenuLabel>{t("statsBar.styleTitle")}</DropdownMenuLabel>
              <div className="px-2 pb-1.5 pt-0.5 flex items-center gap-1.5">
                {styleOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className="tg-btn flex-1"
                    data-size="small"
                    aria-pressed={statsBarStyle === option.value}
                    onClick={() => setStatsBarStyle(option.value)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              <DropdownMenuSeparator />
            </>
          )}
          <DropdownMenuLabel>
            {t("statsBar.displayOptionsTitle")}
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {(Object.keys(displayOptions) as Array<keyof DisplayOptions>).map(
            (key) => (
              <DropdownMenuItem
                key={key}
                onSelect={(event) => event.preventDefault()}
                className="flex items-center justify-between gap-4 cursor-pointer"
              >
                <span>
                  {
                    {
                      currentTime: t("statsBar.currentTime"),
                      currentOnline: t("statsBar.currentOnline"),
                      regionOverview: t("statsBar.region"),
                      trafficOverview: t("statsBar.traffic"),
                      networkSpeed: t("statsBar.networkSpeed"),
                    }[key]
                  }
                </span>
                <Switch
                  checked={displayOptions[key]}
                  onCheckedChange={(checked) =>
                    setDisplayOptions({ [key]: checked })
                  }
                />
              </DropdownMenuItem>
            )
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }
);
