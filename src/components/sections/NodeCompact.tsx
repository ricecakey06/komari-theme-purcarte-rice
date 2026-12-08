import { memo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatBytes, formatUptime, getOSImage } from "@/utils";
import type { NodeData } from "@/types/node";
import { Link } from "react-router-dom";
import {
  CpuIcon,
  MemoryStickIcon,
  HardDriveIcon,
  ZapIcon,
  ArrowUpDownIcon,
  GaugeIcon,
  Info,
} from "lucide-react";
import Flag from "./Flag";
import { Tag } from "../ui/tag";
import { DaysLeftBar } from "../ui/days-left-bar";
import { useNodeCommons } from "@/hooks/useNodeCommons";
import { useLocale } from "@/config/hooks";
import { useAppConfig } from "@/config";
import { NodeDisplayContainer } from "./NodeDisplay";
import { StatusDot } from "@/viz/StatusDot";
import {
  preloadInstancePage,
  preloadNodeDetailModal,
} from "@/utils/preload";

interface NodeCompactContainerProps {
  nodes: NodeData[];
  resetKey?: string;
}

export const NodeCompactContainer = ({
  nodes,
  resetKey,
}: NodeCompactContainerProps) => {
  return (
    <NodeDisplayContainer
      nodes={nodes}
      initialCount={20}
      batchSize={16}
      resetKey={resetKey}
    >
      {(node, onShowDetails) => (
        <NodeCompact
          key={node.uuid}
          node={node}
          onShowDetails={onShowDetails}
        />
      )}
    </NodeDisplayContainer>
  );
};

interface NodeCompactProps {
  node: NodeData;
  onShowDetails: () => void;
}

export const NodeCompact = memo(({ node, onShowDetails }: NodeCompactProps) => {
  const {
    stats,
    isOnline,
    tagList,
    cpuUsage,
    memUsage,
    diskUsage,
    load,
    expired_at,
    daysLeftStatus,
    daysLeftPercentage,
    daysLeftText,
  } = useNodeCommons(node);
  const { t } = useLocale();
  const { enableLiquidGlass } = useAppConfig();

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
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5">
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
            <Flag flag={node.region} size={"4"} />
            <img
              src={getOSImage(node.os)}
              alt={node.os}
              className="size-4 object-contain shrink-0"
              loading="lazy"
              decoding="async"
            />
            <CardTitle className="text-sm font-semibold truncate">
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
          <Info className="size-3.5" aria-hidden="true" />
        </button>
      </CardHeader>
      <CardContent className="flex-grow space-y-2 text-xs flex-shrink-0">
        {tagList.length > 0 && (
          <div className="flex flex-wrap gap-1">
            <Tag tags={tagList} />
          </div>
        )}
        <div className="tg-well flex items-center justify-between px-3 py-1.5">
          <div className="flex items-center gap-1">
            <CpuIcon className="size-3.5 opacity-65" />
            <span>{cpuUsage.toFixed(0)}%</span>
          </div>
          <div className="flex items-center gap-1">
            <MemoryStickIcon className="size-3.5 opacity-65" />
            <span>{memUsage.toFixed(0)}%</span>
          </div>
          <div className="flex items-center gap-1">
            <HardDriveIcon className="size-3.5 opacity-65" />
            <span>{diskUsage.toFixed(0)}%</span>
          </div>
          <div className="flex items-center gap-1">
            <ZapIcon className="size-3.5 opacity-65" />
            <span>{load}</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 pt-0.5">
          <div className="flex items-center gap-2">
            <GaugeIcon className="size-4 opacity-65 shrink-0" />
            <div>
              <div>
                {t("node.uploadPrefix")}{" "}
                {stats
                  ? formatBytes(stats.net_out, true)
                  : t("node.notAvailable")}
              </div>
              <div>
                {t("node.downloadPrefix")}{" "}
                {stats
                  ? formatBytes(stats.net_in, true)
                  : t("node.notAvailable")}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ArrowUpDownIcon className="size-4 opacity-65 shrink-0" />
            <div>
              <div>
                {t("node.uploadPrefix")}{" "}
                {stats
                  ? formatBytes(stats.net_total_up)
                  : t("node.notAvailable")}
              </div>
              <div>
                {t("node.downloadPrefix")}{" "}
                {stats
                  ? formatBytes(stats.net_total_down)
                  : t("node.notAvailable")}
              </div>
            </div>
          </div>
        </div>
        <div className="tg-divider pt-2 flex items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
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
              <span className="opacity-70">
                {t("node.expiredAt")} {expired_at}
              </span>
            )}
          </div>
          <span className="shrink-0 opacity-75">
            {isOnline && stats ? (
              <>
                <span className="mr-1">{t("node.uptime")}</span>
                <span>{formatUptime(stats.uptime)}</span>
              </>
            ) : (
              <span className="tg-tag">{t("node.offline")}</span>
            )}
          </span>
        </div>
      </CardContent>
    </Card>
  );
});

NodeCompact.displayName = "NodeCompact";
