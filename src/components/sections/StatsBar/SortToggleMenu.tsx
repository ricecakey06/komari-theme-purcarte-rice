import { memo } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ArrowDown, ArrowUp, ArrowDownUp } from "lucide-react";
import { cn } from "@/utils";
import type { StatsBarProps } from "./types";
import { useLocale } from "@/config/hooks";

export const SortToggleMenu = memo(
  ({
    onSort,
    sortKey,
    sortDirection,
  }: Pick<StatsBarProps, "onSort" | "sortKey" | "sortDirection">) => {
    const { t } = useLocale();
    const sortOptions: {
      key: "trafficUp" | "trafficDown" | "speedUp" | "speedDown";
      label: string;
    }[] = [
      { key: "trafficUp", label: t("sort.trafficUp") },
      { key: "trafficDown", label: t("sort.trafficDown") },
      { key: "speedUp", label: t("sort.speedUp") },
      { key: "speedDown", label: t("sort.speedDown") },
    ];

    return (
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="tg-btn shrink-0"
            data-size="small"
            data-icon=""
            aria-pressed={sortKey != null}
            aria-label={t("sort.title")}
            title={t("sort.title")}
          >
            <ArrowDownUp className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-[10rem]">
          <DropdownMenuLabel>{t("sort.title")}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {sortOptions.map(({ key, label }) => (
            <DropdownMenuItem
              key={key}
              className="flex items-center justify-between gap-3 cursor-pointer"
              onSelect={() => onSort?.(key, "desc")}
            >
              <span className={cn(sortKey === key && "font-semibold")}>
                {label}
              </span>
              {sortKey === key &&
                (sortDirection === "desc" ? (
                  <ArrowDown className="h-3.5 w-3.5" />
                ) : (
                  <ArrowUp className="h-3.5 w-3.5" />
                ))}
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="flex items-center justify-between cursor-pointer opacity-80"
            onSelect={() => onSort?.(null, "desc")}
          >
            {t("sort.reset")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }
);
