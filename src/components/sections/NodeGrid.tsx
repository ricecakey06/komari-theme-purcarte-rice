import { memo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  formatBytes,
  formatUptime,
  getOSImage,
  formatTrafficLimit,
} from "@/utils";
import type { NodeData } from "@/types/node";
import { Link } from "react-router-dom";
import { CpuIcon, MemoryStickIcon, HardDriveIcon, Info } from "lucide-react";
import Flag from "./Flag";
import { Tag } from "../ui/tag";
import { useNodeCommons } from "@/hooks/useNodeCommons";
import { ProgressBar } from "../ui/progress-bar";
import { DaysLeftBar } from "../ui/days-left-bar";
import { CircleProgress } from "../ui/progress-circle";
import { useAppConfig } from "@/config";
import { useLocale } from "@/config/hooks";
import { NodeDisplayContainer } from "./NodeDisplay";
import { StatusDot, Swatch } from "@/viz/StatusDot";
import {
  preloadInstancePage,
  preloadNodeDetailModal,
} from "@/utils/preload";

interface NodeGridContainerProps {
  nodes: NodeData[];
  enableSwap: boolean;
  selectTrafficProgressStyle: "circular" | "linear";
  resetKey?: string;
}

export const NodeGridContainer = ({
  nodes,
  enableSwap,
  selectTrafficProgressStyle,
  resetKey,
}: NodeGridContainerProps) => {
  return (
    <NodeDisplayContainer
      nodes={nodes}
      initialCount={16}
      batchSize={12}
      resetKey={resetKey}
    >
      {(node, onShowDetails) => (
        <NodeGrid
          key={node.uuid}
          node={node}
          enableSwap={enableSwap}
          selectTrafficProgressStyle={selectTrafficProgressStyle}
          onShowDetails={onShowDetails}
        />
      )}
    </NodeDisplayContainer>
  );
};

interface NodeGridProps {
  node: NodeData;
  enableSwap: boolean;
  selectTrafficProgressStyle: "circular" | "linear";
  onShowDetails: () => void;
}

export const NodeGrid = memo(({
  node,
  enableSwap,
  selectTrafficProgressStyle,
  onShowDetails,
}: NodeGridProps) => {
  const {
    stats,
    isOnline,
    tagList,
    cpuUsage,
    memUsage,
    swapUsage,
    diskUsage,
    load,
    expired_at,
    trafficPercentage,
    daysLeftStatus,
    daysLeftPercentage,
    daysLeftText,
  } = useNodeCommons(node);
  const { isShowHWBarInCard, isShowValueUnderProgressBar, enableLiquidGlass } =
    useAppConfig();
  const { t } = useLocale();

  return (
    <Card
      data-interactive=""
      data-stale={!isOnline ? "" : undefined}
      className={`num flex flex-col mx-auto w-full max-w-sm ${
        !isOnline && !enableLiquidGlass
          ? "striped-bg-red-translucent-diagonal ring-2 ring-red-500/50"
          : ""
      }`}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <Link
          to={`/instance/${node.uuid}`}
          className="hover:underline min-w-0"
          onMouseEnter={preloadInstancePage}
          onFocus={preloadInstancePage}
        >
          <div className="flex items-center gap-2 min-w-0">
            <StatusDot
              tone={isOnline ? "ok" : "idle"}
              pulse={isOnline}
              size="sm"
            />
            <Flag flag={node.region} />
            <img
              src={getOSImage(node.os)}
              alt={node.os}
              className="w-5 h-5 object-contain shrink-0"
              loading="lazy"
              decoding="async"
            />
            <CardTitle className="text-base font-semibold truncate">
              {node.name}
            </CardTitle>
          </div>
        </Link>
        <button
          type="button"
          className="tg-btn shrink-0"
          data-size="small"
          data-icon=""
          aria-label={t("node.details", { name: node.name })}
          onMouseEnter={preloadNodeDetailModal}
          onFocus={preloadNodeDetailModal}
          onClick={onShowDetails}
        >
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </CardHeader>

      <CardContent className="flex-grow space-y-3 text-sm text-nowrap">
        {tagList.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            <Tag tags={tagList} />
          </div>
        )}

        {isShowHWBarInCard && (
          <div className="tg-well flex items-center justify-around px-3 py-1.5 text-xs whitespace-nowrap">
            <div className="flex items-center gap-1 opacity-85">
              <CpuIcon className="size-3.5 opacity-70 flex-shrink-0" />
              <span>
                {node.cpu_cores} {t("node.cores")}
              </span>
            </div>
            <div className="flex items-center gap-1 opacity-85">
              <MemoryStickIcon className="size-3.5 opacity-70 flex-shrink-0" />
              <span>{formatBytes(node.mem_total)}</span>
            </div>
            <div className="flex items-center gap-1 opacity-85">
              <HardDriveIcon className="size-3.5 opacity-70 flex-shrink-0" />
              <span>{formatBytes(node.disk_total)}</span>
            </div>
          </div>
        )}

        <div className="space-y-2.5">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="opacity-75">{t("node.cpu")}</span>
              <div className="w-3/4 flex items-center gap-2">
                <ProgressBar value={cpuUsage} />
                <span className="w-10 text-right font-medium">
                  {cpuUsage.toFixed(0)}%
                </span>
              </div>
            </div>
            {isShowValueUnderProgressBar && (
              <div className="mt-0.5 flex text-[11px] items-center justify-between opacity-65">
                <span>
                  {node.cpu_cores} {t("node.cores")}
                </span>
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="opacity-75">{t("node.mem")}</span>
              <div className="w-3/4 flex items-center gap-2">
                <ProgressBar value={memUsage} />
                <span className="w-10 text-right font-medium">
                  {memUsage.toFixed(0)}%
                </span>
              </div>
            </div>
            {isShowValueUnderProgressBar && (
              <div className="mt-0.5 flex text-[11px] items-center justify-between opacity-65">
                <span>
                  {node.mem_total > 0
                    ? `${formatBytes(node.mem_total)}`
                    : t("node.notAvailable")}
                </span>
                <span>
                  {stats ? `${formatBytes(stats.ram)}` : t("node.notAvailable")}
                </span>
              </div>
            )}
          </div>

          {enableSwap && (
            <div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="opacity-75">{t("node.swap")}</span>
                <div className="w-3/4 flex items-center gap-2">
                  <ProgressBar value={swapUsage} />
                  {node.swap_total > 0 ? (
                    <span className="w-10 text-right font-medium">
                      {swapUsage.toFixed(0)}%
                    </span>
                  ) : (
                    <span className="w-10 text-right opacity-55">
                      {t("node.off")}
                    </span>
                  )}
                </div>
              </div>
              {isShowValueUnderProgressBar && (
                <div className="mt-0.5 flex text-[11px] items-center justify-between opacity-65">
                  <span>
                    {node.swap_total > 0
                      ? `${formatBytes(node.swap_total)}`
                      : t("node.notEnabled")}
                  </span>
                  <span>
                    {stats
                      ? `${formatBytes(stats.swap)}`
                      : t("node.notAvailable")}
                  </span>
                </div>
              )}
            </div>
          )}

          <div>
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="opacity-75">{t("node.disk")}</span>
              <div className="w-3/4 flex items-center gap-2">
                <ProgressBar value={diskUsage} />
                <span className="w-10 text-right font-medium">
                  {diskUsage.toFixed(0)}%
                </span>
              </div>
            </div>
            {isShowValueUnderProgressBar && (
              <div className="mt-0.5 flex text-[11px] items-center justify-between opacity-65">
                <span>
                  {node.disk_total > 0
                    ? `${formatBytes(node.disk_total)}`
                    : t("node.notAvailable")}
                </span>
                <span>
                  {stats ? `${formatBytes(stats.disk)}` : t("node.notAvailable")}
                </span>
              </div>
            )}
          </div>

          {selectTrafficProgressStyle === "linear" && (
            <div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="opacity-75">{t("node.traffic")}</span>
                <div className="w-3/4 flex items-center gap-2">
                  <ProgressBar value={trafficPercentage} />
                  <span className="w-10 text-right font-medium">
                    {node.traffic_limit !== 0
                      ? `${trafficPercentage.toFixed(0)}%`
                      : t("node.off")}
                  </span>
                </div>
              </div>
              <div className="mt-0.5 flex text-[11px] items-center justify-between opacity-65">
                <span>
                  {formatTrafficLimit(
                    node.traffic_limit,
                    node.traffic_limit_type
                  )}
                </span>
                <span>
                  {stats
                    ? `${t("node.uploadPrefix")} ${formatBytes(
                        stats.net_total_up
                      )} ${t("node.downloadPrefix")} ${formatBytes(
                        stats.net_total_down
                      )}`
                    : t("node.notAvailable")}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="tg-divider pt-2.5 space-y-2">
          <div className="flex justify-between items-center text-xs">
            <span className="opacity-70">{t("node.network")}</span>
            <div className="flex items-center gap-2.5">
              <span>
                <Swatch tone="sky" />
                {t("node.uploadPrefix")}{" "}
                {stats
                  ? formatBytes(stats.net_out, true)
                  : t("node.notAvailable")}
              </span>
              <span>
                <Swatch tone="ok" />
                {t("node.downloadPrefix")}{" "}
                {stats
                  ? formatBytes(stats.net_in, true)
                  : t("node.notAvailable")}
              </span>
            </div>
          </div>

          {selectTrafficProgressStyle === "circular" && (
            <div className="flex items-center justify-between text-xs">
              <span className="opacity-70">{t("node.traffic")}</span>
              <div className="flex items-center gap-2.5">
                {node.traffic_limit !== 0 && (
                  <CircleProgress
                    value={trafficPercentage}
                    maxValue={100}
                    size={32}
                    strokeWidth={3.5}
                    showPercentage={true}
                  />
                )}
                <div className="text-right">
                  <div>
                    <span>
                      {t("node.uploadPrefix")}{" "}
                      {stats
                        ? formatBytes(stats.net_total_up)
                        : t("node.notAvailable")}
                    </span>
                    <span className="ml-2">
                      {t("node.downloadPrefix")}{" "}
                      {stats
                        ? formatBytes(stats.net_total_down)
                        : t("node.notAvailable")}
                    </span>
                  </div>
                  {node.traffic_limit !== 0 && isOnline && stats && (
                    <div className="text-[11px] opacity-65">
                      {formatTrafficLimit(
                        node.traffic_limit,
                        node.traffic_limit_type
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-between text-xs">
            <span className="opacity-70">{t("node.load")}</span>
            <span className="opacity-85">{load}</span>
          </div>
        </div>

        <div className="tg-divider pt-2.5 flex justify-between text-xs items-center gap-3">
          <div className="flex flex-col justify-start min-w-0 flex-1">
            {daysLeftStatus !== "none" ? (
              <DaysLeftBar
                label={
                  daysLeftStatus === "normal"
                    ? `${t("node.expiredAt")} ${expired_at}`
                    : t("node.expiredAt")
                }
                status={daysLeftStatus}
                percentage={daysLeftPercentage}
                text={daysLeftText}
              />
            ) : (
              <div className="flex justify-start opacity-70 truncate">
                <span className="mr-1">{t("node.expiredAt")}</span>
                <span>{expired_at}</span>
              </div>
            )}
          </div>
          <div className="shrink-0 opacity-75">
            {isOnline && stats ? (
              <>
                <span className="mr-1">{t("node.uptime")}</span>
                <span>{formatUptime(stats.uptime)}</span>
              </>
            ) : (
              <span className="tg-tag">{t("node.offline")}</span>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
});

NodeGrid.displayName = "NodeGrid";
