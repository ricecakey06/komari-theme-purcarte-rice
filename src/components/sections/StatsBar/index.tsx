import { useEffect, useMemo, useState } from "react";
import { Activity, ArrowUpDown, Globe } from "lucide-react";
import { cn, formatBytes } from "@/utils";
import { useAppConfig } from "@/config";
import { useIsMobile } from "@/hooks/useMobile";
import { CurrentTimeChip, StatChip } from "./StatChips";
import { GroupSelector } from "./GroupSelector";
import { SortToggleMenu } from "./SortToggleMenu";
import { StatsToggleMenu } from "./StatsToggleMenu";
import { nextGreeting, pickRandomGreeting } from "./greeting";
import { useLocale } from "@/config/hooks";
import type { StatsBarProps, SortKey } from "./types";
import { Card } from "@/components/ui/card";
import { Glass } from "@/glass/Glass";
import { StatusDot, Swatch } from "@/viz/StatusDot";
import Flag from "../Flag";

export type { StatsBarProps };

const MAX_REGION_FLAGS = 6;

export const StatsBar = (props: StatsBarProps) => {
  const {
    displayOptions,
    setDisplayOptions,
    statsBarStyle: statsBarStyleProp,
    setStatsBarStyle,
    stats,
    loading,
    groups,
    selectedGroup,
    onSelectGroup,
    onSort: onSortProp,
    sortKey: sortKeyProp,
    sortDirection: sortDirectionProp,
  } = props;

  const [sortState, setSortState] = useState<{
    key: SortKey;
    direction: "asc" | "desc";
  }>({
    key: sortKeyProp ?? null,
    direction: sortDirectionProp ?? "desc",
  });

  // Randomly pick one greeting language (zh / en / ja) per mount
  const [greeting, setGreeting] = useState(() => pickRandomGreeting());

  useEffect(() => {
    setSortState({
      key: sortKeyProp ?? null,
      direction: sortDirectionProp ?? "desc",
    });
  }, [sortKeyProp, sortDirectionProp]);

  const { key: sortKey, direction: sortDirection } = sortState;

  const handleSort = (key: SortKey) => {
    let newDirection: "asc" | "desc" = "desc";
    if (key !== null && key === sortKey) {
      newDirection = sortDirection === "desc" ? "asc" : "desc";
    }
    setSortState({ key, direction: newDirection });
    if (onSortProp) {
      onSortProp(key, newDirection);
    }
  };

  const {
    isShowStatsInHeader,
    mergeGroupsWithStats,
    enableGroupedBar,
    enableSortControl,
    selectedStatsBarStyle,
  } = useAppConfig();
  const isMobile = useIsMobile();
  const { t } = useLocale();

  const activeStyle = statsBarStyleProp ?? selectedStatsBarStyle ?? "bento";

  const headerStats = useMemo(() => {
    const entries: {
      key: string;
      label: string;
      lines: string[];
      isLabelVertical?: boolean;
      textLeft?: boolean;
    }[] = [];

    if (displayOptions.currentOnline) {
      entries.push({
        key: "currentOnline",
        label: t("statsBar.currentOnline"),
        lines: [loading ? "..." : `${stats.onlineCount} / ${stats.totalCount}`],
      });
    }
    if (displayOptions.regionOverview) {
      entries.push({
        key: "regionOverview",
        label: t("statsBar.region"),
        lines: [loading ? "..." : String(stats.uniqueRegions)],
      });
    }
    if (displayOptions.trafficOverview) {
      entries.push({
        key: "trafficOverview",
        label: t("statsBar.trafficShort"),
        lines: loading
          ? ["..."]
          : [
              `${t("node.uploadPrefix")} ${formatBytes(stats.totalTrafficUp)}`,
              `${t("node.downloadPrefix")} ${formatBytes(
                stats.totalTrafficDown
              )}`,
            ],
        isLabelVertical: true,
        textLeft: true,
      });
    }
    if (displayOptions.networkSpeed) {
      entries.push({
        key: "networkSpeed",
        label: t("statsBar.networkSpeedShort"),
        lines: loading
          ? ["..."]
          : [
              `${t("node.uploadPrefix")} ${formatBytes(
                stats.currentSpeedUp
              )}/s`,
              `${t("node.downloadPrefix")} ${formatBytes(
                stats.currentSpeedDown
              )}/s`,
            ],
        isLabelVertical: true,
        textLeft: true,
      });
    }
    return entries;
  }, [displayOptions, loading, stats, t]);

  // Compact header-embedded mode
  if (isShowStatsInHeader && !isMobile) {
    return (
      <div className="flex items-center gap-2">
        {enableGroupedBar && mergeGroupsWithStats && (
          <GroupSelector
            groups={groups}
            selectedGroup={selectedGroup}
            onSelectGroup={onSelectGroup}
          />
        )}
        <div className="flex items-center gap-1.5">
          {displayOptions.currentTime && (
            <CurrentTimeChip isInHeader={true} isMobile={isMobile} />
          )}
          {headerStats.map(({ key, ...rest }) => (
            <StatChip
              key={key}
              {...rest}
              isInHeader={true}
              isMobile={isMobile}
            />
          ))}
          <StatsToggleMenu
            displayOptions={displayOptions}
            setDisplayOptions={setDisplayOptions}
            statsBarStyle={activeStyle}
            setStatsBarStyle={setStatsBarStyle}
            hideStyleToggle
          />
          {enableSortControl && (
            <SortToggleMenu
              onSort={handleSort}
              sortKey={sortKey}
              sortDirection={sortDirection}
            />
          )}
        </div>
      </div>
    );
  }

  const onlineRatio =
    stats.totalCount > 0
      ? Math.round((stats.onlineCount / stats.totalCount) * 100)
      : 0;
  const allOnline = stats.totalCount > 0 && stats.onlineCount === stats.totalCount;
  const onlineLevel =
    stats.totalCount === 0
      ? "none"
      : allOnline
      ? "ok"
      : onlineRatio >= 50
      ? "warn"
      : "bad";

  const regions = stats.regions ?? [];
  const visibleFlags = regions.slice(0, MAX_REGION_FLAGS);
  const extraFlags = Math.max(0, regions.length - visibleFlags.length);

  const visibleCardsCount =
    Number(displayOptions.currentOnline) +
    Number(displayOptions.networkSpeed) +
    Number(displayOptions.trafficOverview) +
    Number(displayOptions.regionOverview) +
    Number(displayOptions.currentTime);

  const hasVisibleStats = visibleCardsCount > 0;

  const controlsContent = (
    <>
      {enableGroupedBar && mergeGroupsWithStats && (
        <GroupSelector
          groups={groups}
          selectedGroup={selectedGroup}
          onSelectGroup={onSelectGroup}
        />
      )}
      <StatsToggleMenu
        displayOptions={displayOptions}
        setDisplayOptions={setDisplayOptions}
        statsBarStyle={activeStyle}
        setStatsBarStyle={setStatsBarStyle}
      />
      {enableSortControl && (
        <SortToggleMenu
          onSort={handleSort}
          sortKey={sortKey}
          sortDirection={sortDirection}
        />
      )}
    </>
  );

  // Unified single big Liquid Glass bubble style with large random greeting on the left
  if (activeStyle === "bubble") {
    const bubbleGridClass =
      visibleCardsCount <= 1
        ? "grid-cols-1"
        : visibleCardsCount === 2
        ? "grid-cols-1 @[480px]:grid-cols-2"
        : visibleCardsCount === 3
        ? "grid-cols-2 @[640px]:grid-cols-3"
        : visibleCardsCount === 4
        ? "grid-cols-2 @[760px]:grid-cols-4"
        : "grid-cols-2 @[640px]:grid-cols-3 @[1060px]:grid-cols-5";

    const hasInlineGroup = Boolean(enableGroupedBar && mergeGroupsWithStats);

    return (
      <section aria-label={t("statsBar._")} className="@container my-4">
        <Glass
          key="bubble"
          size="large"
          refract
          className="stats-bubble tg-rise flex flex-col gap-3.5 px-5 py-4 @[1060px]:flex-row @[1060px]:items-center @[1060px]:gap-5 @[1060px]:px-7 @[1060px]:py-4.5"
        >
          {/* Left hero multilingual greeting */}
          <div className="flex items-center justify-between gap-3 shrink-0 @[1060px]:min-w-[136px]">
            <button
              type="button"
              lang={greeting.lang}
              className="stats-bubble-greeting flex items-center rounded-xl cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4"
              title={t("statsBar.greetingTooltip")}
              aria-label={`${greeting.text} · ${t("statsBar.greetingTooltip")}`}
              onClick={() => setGreeting((previous) => nextGreeting(previous))}
            >
              <span
                key={greeting.code}
                className="tg-quote-swap whitespace-nowrap text-3xl @[640px]:text-[34px] @[1200px]:text-[38px] font-bold tracking-tight leading-none"
              >
                {greeting.text}
              </span>
            </button>
            <div className="flex items-center gap-1.5 @[1060px]:hidden">
              {controlsContent}
            </div>
          </div>

          <div className="stats-bubble-divider" aria-hidden="true" />

          {/* All live metrics inside the same bubble */}
          {hasVisibleStats ? (
            <div
              className={cn(
                "grid flex-1 min-w-0 gap-x-4 gap-y-3.5 pt-3 border-t border-(--tg-hairline) @[1060px]:border-t-0 @[1060px]:pt-0 @[1060px]:gap-0 @[1060px]:items-stretch",
                bubbleGridClass
              )}
            >
              {displayOptions.currentOnline && (
                <div className="stats-bubble-cell num flex min-w-0 flex-col justify-between gap-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="flex items-center gap-1.5 opacity-70 truncate">
                      <StatusDot
                        tone={
                          stats.totalCount === 0
                            ? "idle"
                            : allOnline
                            ? "ok"
                            : "warn"
                        }
                        pulse={allOnline}
                        size="sm"
                      />
                      <span className="truncate">
                        {t("statsBar.currentOnline")}
                      </span>
                    </span>
                    {!loading && stats.totalCount > 0 && (
                      <span className="text-[11px] font-medium opacity-65">
                        {onlineRatio}%
                      </span>
                    )}
                  </div>
                  <div className="flex items-baseline gap-1 leading-none">
                    <span className="text-lg @[1180px]:text-xl font-semibold tracking-tight">
                      {loading ? "—" : stats.onlineCount}
                    </span>
                    {!loading && (
                      <span className="text-xs font-normal opacity-50">
                        / {stats.totalCount}
                      </span>
                    )}
                  </div>
                  <div className="tg-meter h-1.5 viz" data-level={onlineLevel}>
                    <div
                      className="tg-meter-fill"
                      style={{ width: `${loading ? 0 : onlineRatio}%` }}
                    />
                  </div>
                </div>
              )}

              {displayOptions.networkSpeed && (
                <div className="stats-bubble-cell num flex min-w-0 flex-col justify-between gap-1.5">
                  <div className="flex items-center gap-1.5 text-xs opacity-70">
                    <Activity
                      size={13}
                      className="shrink-0 opacity-80"
                      aria-hidden="true"
                    />
                    <span className="truncate">
                      {t("statsBar.networkSpeed")}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-baseline justify-between gap-1.5 text-xs">
                      <span className="opacity-70 shrink-0">
                        <Swatch tone="sky" />
                        {t("node.uploadPrefix")}
                      </span>
                      <span className="text-[13px] font-semibold whitespace-nowrap">
                        {loading
                          ? "—"
                          : `${formatBytes(stats.currentSpeedUp)}/s`}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between gap-1.5 text-xs">
                      <span className="opacity-70 shrink-0">
                        <Swatch tone="ok" />
                        {t("node.downloadPrefix")}
                      </span>
                      <span className="text-[13px] font-semibold whitespace-nowrap">
                        {loading
                          ? "—"
                          : `${formatBytes(stats.currentSpeedDown)}/s`}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {displayOptions.trafficOverview && (
                <div className="stats-bubble-cell num flex min-w-0 flex-col justify-between gap-1.5">
                  <div className="flex items-center gap-1.5 text-xs opacity-70">
                    <ArrowUpDown
                      size={13}
                      className="shrink-0 opacity-80"
                      aria-hidden="true"
                    />
                    <span className="truncate">{t("statsBar.traffic")}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-baseline justify-between gap-1.5 text-xs">
                      <span className="opacity-70 shrink-0">
                        <Swatch tone="violet" />
                        {t("node.uploadPrefix")}
                      </span>
                      <span className="text-[13px] font-semibold whitespace-nowrap">
                        {loading ? "—" : formatBytes(stats.totalTrafficUp)}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between gap-1.5 text-xs">
                      <span className="opacity-70 shrink-0">
                        <Swatch tone="warn" />
                        {t("node.downloadPrefix")}
                      </span>
                      <span className="text-[13px] font-semibold whitespace-nowrap">
                        {loading ? "—" : formatBytes(stats.totalTrafficDown)}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {displayOptions.regionOverview && (
                <div className="stats-bubble-cell num flex min-w-0 flex-col justify-between gap-1.5">
                  <div className="flex items-center gap-1.5 text-xs opacity-70">
                    <Globe
                      size={13}
                      className="shrink-0 opacity-80"
                      aria-hidden="true"
                    />
                    <span className="truncate">{t("statsBar.region")}</span>
                  </div>
                  <div className="flex items-baseline gap-1.5 leading-none">
                    <span className="text-lg @[1180px]:text-xl font-semibold tracking-tight">
                      {loading ? "—" : stats.uniqueRegions}
                    </span>
                    <span className="text-xs opacity-55">个地区</span>
                  </div>
                  <div className="flex items-center gap-1 min-h-[18px] overflow-hidden">
                    {visibleFlags.length > 0 ? (
                      <>
                        {visibleFlags.map((region) => (
                          <Flag key={region} flag={region} size="4" />
                        ))}
                        {extraFlags > 0 && (
                          <span className="tg-tag h-4 px-1.5 text-[10px]">
                            +{extraFlags}
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="text-xs opacity-45">—</span>
                    )}
                  </div>
                </div>
              )}

              {displayOptions.currentTime && (
                <div className="stats-bubble-cell min-w-0">
                  <CurrentTimeChip isMobile={isMobile} variant="bubble" />
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-1 items-center justify-center py-2 text-xs opacity-70 border-t border-(--tg-hairline) @[1060px]:border-t-0">
              {t("statsBar.statsHidden")}
            </div>
          )}

          {/* Desktop action controls */}
          <div
            className={cn(
              "hidden @[1060px]:flex items-center justify-center gap-1.5 shrink-0",
              hasInlineGroup ? "flex-row" : "flex-col"
            )}
          >
            {controlsContent}
          </div>
        </Glass>
      </section>
    );
  }

  // Default Bento KPI cards style
  const gridColsClass =
    visibleCardsCount <= 1
      ? "grid-cols-1"
      : visibleCardsCount === 2
      ? "grid-cols-1 @md:grid-cols-2"
      : visibleCardsCount === 3
      ? "grid-cols-2 @2xl:grid-cols-3"
      : visibleCardsCount === 4
      ? "grid-cols-2 @3xl:grid-cols-4"
      : "grid-cols-2 @lg:grid-cols-3 @5xl:grid-cols-5";

  return (
    <section
      aria-label={t("statsBar._")}
      className="@container my-4 flex flex-col gap-2.5 sm:flex-row sm:items-stretch"
    >
      {hasVisibleStats ? (
        <div
          key="bento"
          className={cn("tg-stagger-grid grid flex-1 gap-3", gridColsClass)}
        >
          {/* 1. Fleet Online KPI */}
          {displayOptions.currentOnline && (
            <Card
              data-interactive=""
              className="num flex min-w-0 flex-col justify-between gap-2 px-4 py-3.5"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="flex items-center gap-2 opacity-70 truncate">
                  <StatusDot
                    tone={
                      stats.totalCount === 0
                        ? "idle"
                        : allOnline
                        ? "ok"
                        : "warn"
                    }
                    pulse={allOnline}
                    size="sm"
                  />
                  <span className="truncate">{t("statsBar.currentOnline")}</span>
                </span>
                {!loading && stats.totalCount > 0 && (
                  <span className="text-[11px] font-medium opacity-65">
                    {onlineRatio}%
                  </span>
                )}
              </div>
              <div className="flex items-baseline gap-1 leading-none">
                <span className="text-xl sm:text-2xl font-semibold tracking-tight">
                  {loading ? "—" : stats.onlineCount}
                </span>
                {!loading && (
                  <span className="text-sm font-normal opacity-50">
                    / {stats.totalCount}
                  </span>
                )}
              </div>
              <div className="tg-meter h-1.5 viz" data-level={onlineLevel}>
                <div
                  className="tg-meter-fill"
                  style={{ width: `${loading ? 0 : onlineRatio}%` }}
                />
              </div>
            </Card>
          )}

          {/* 2. Live Network Speed KPI */}
          {displayOptions.networkSpeed && (
            <Card
              data-interactive=""
              className="num flex min-w-0 flex-col justify-between gap-2 px-4 py-3.5"
            >
              <div className="flex items-center gap-1.5 text-xs opacity-70">
                <Activity
                  size={13}
                  className="shrink-0 opacity-80"
                  aria-hidden="true"
                />
                <span className="truncate">{t("statsBar.networkSpeed")}</span>
              </div>
              <div className="flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="opacity-70 shrink-0">
                    <Swatch tone="sky" />
                    {t("node.uploadPrefix")}
                  </span>
                  <span className="text-sm font-semibold whitespace-nowrap">
                    {loading ? "—" : `${formatBytes(stats.currentSpeedUp)}/s`}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="opacity-70 shrink-0">
                    <Swatch tone="ok" />
                    {t("node.downloadPrefix")}
                  </span>
                  <span className="text-sm font-semibold whitespace-nowrap">
                    {loading ? "—" : `${formatBytes(stats.currentSpeedDown)}/s`}
                  </span>
                </div>
              </div>
            </Card>
          )}

          {/* 3. Total Traffic KPI */}
          {displayOptions.trafficOverview && (
            <Card
              data-interactive=""
              className="num flex min-w-0 flex-col justify-between gap-2 px-4 py-3.5"
            >
              <div className="flex items-center gap-1.5 text-xs opacity-70">
                <ArrowUpDown
                  size={13}
                  className="shrink-0 opacity-80"
                  aria-hidden="true"
                />
                <span className="truncate">{t("statsBar.traffic")}</span>
              </div>
              <div className="flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="opacity-70 shrink-0">
                    <Swatch tone="violet" />
                    {t("node.uploadPrefix")}
                  </span>
                  <span className="text-sm font-semibold whitespace-nowrap">
                    {loading ? "—" : formatBytes(stats.totalTrafficUp)}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="opacity-70 shrink-0">
                    <Swatch tone="warn" />
                    {t("node.downloadPrefix")}
                  </span>
                  <span className="text-sm font-semibold whitespace-nowrap">
                    {loading ? "—" : formatBytes(stats.totalTrafficDown)}
                  </span>
                </div>
              </div>
            </Card>
          )}

          {/* 4. Lit Regions KPI with Flag Cluster */}
          {displayOptions.regionOverview && (
            <Card
              data-interactive=""
              className="num flex min-w-0 flex-col justify-between gap-2 px-4 py-3.5"
            >
              <div className="flex items-center gap-1.5 text-xs opacity-70">
                <Globe
                  size={13}
                  className="shrink-0 opacity-80"
                  aria-hidden="true"
                />
                <span className="truncate">{t("statsBar.region")}</span>
              </div>
              <div className="flex items-baseline gap-1.5 leading-none">
                <span className="text-xl sm:text-2xl font-semibold tracking-tight">
                  {loading ? "—" : stats.uniqueRegions}
                </span>
                <span className="text-xs opacity-55">个地区</span>
              </div>
              <div className="flex items-center gap-1.5 min-h-[18px] overflow-hidden">
                {visibleFlags.length > 0 ? (
                  <>
                    {visibleFlags.map((region) => (
                      <Flag key={region} flag={region} size="4" />
                    ))}
                    {extraFlags > 0 && (
                      <span className="tg-tag h-4 px-1.5 text-[10px]">
                        +{extraFlags}
                      </span>
                    )}
                  </>
                ) : (
                  <span className="text-xs opacity-45">—</span>
                )}
              </div>
            </Card>
          )}

          {/* 5. Live Clock & Date KPI */}
          {displayOptions.currentTime && (
            <CurrentTimeChip isMobile={isMobile} />
          )}
        </div>
      ) : (
        <Card className="flex flex-1 items-center justify-center px-4 py-3 text-xs opacity-70">
          {t("statsBar.statsHidden")}
        </Card>
      )}

      {/* Compact Liquid Glass action dock for StatsBar controls */}
      <Glass
        shape="capsule"
        refract
        className={cn(
          "flex items-center justify-center gap-1.5 p-1.5 shrink-0",
          isMobile || !hasVisibleStats ? "flex-row self-end" : "sm:flex-col"
        )}
      >
        {controlsContent}
      </Glass>
    </section>
  );
};
