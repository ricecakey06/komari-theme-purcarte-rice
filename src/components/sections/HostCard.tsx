import { ChevronRight, Info } from "lucide-react";
import { Link } from "react-router-dom";
import type { NodeData } from "@/types/node";
import { useNodeCommons } from "@/hooks/useNodeCommons";
import { useLocale } from "@/config/hooks";
import { formatBytes, formatTrafficLimit, formatUptime, getOSImage } from "@/utils";
import { Surface } from "@/glass/Surface";
import { RingGauge } from "@/viz/RingGauge";
import { LiquidGauge } from "@/viz/LiquidGauge";
import { StatusDot, Swatch } from "@/viz/StatusDot";
import Flag from "./Flag";
import { Tag } from "../ui/tag";
import {
  preloadInstancePage,
  preloadNodeDetailModal,
} from "@/utils/preload";

interface HostCardProps {
  node: NodeData;
  onShowDetails?: () => void;
}

/**
 * Hero card ported from Tanzhen's primary HostCard:
 * displays a designated Komari node full-width above the fleet grid with large
 * RingGauge (CPU & Disk), animated LiquidGauge (Memory) and live network/traffic wells.
 */
export function HostCard({ node, onShowDetails }: HostCardProps) {
  const {
    stats,
    isOnline,
    tagList,
    cpuUsage,
    memUsage,
    diskUsage,
    load,
    expired_at,
    daysLeftText,
    daysLeftStatus,
  } = useNodeCommons(node);
  const { t } = useLocale();

  const subtitle = [
    node.os,
    `${node.cpu_cores} ${t("node.cores")}`,
    formatBytes(node.mem_total),
    formatBytes(node.disk_total),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <Surface
      as="section"
      size="large"
      className="min-w-0 p-5 sm:p-6 my-4"
      data-stale={!isOnline ? "" : undefined}
      aria-label={`${t("node.primaryBadge")} ${node.name}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <Flag flag={node.region} />
            <img
              src={getOSImage(node.os)}
              alt={node.os}
              className="w-6 h-6 object-contain"
              loading="lazy"
              decoding="async"
            />
            <Link
              to={`/instance/${node.uuid}`}
              className="text-xl font-semibold tracking-tight sm:text-2xl hover:underline"
              onMouseEnter={preloadInstancePage}
              onFocus={preloadInstancePage}
            >
              {node.name}
            </Link>
            <span className="tg-tag">{t("node.primaryBadge")}</span>
            {node.group && <span className="tg-tag">{node.group}</span>}
          </div>
          {subtitle && (
            <p className="mt-1 text-xs opacity-75 sm:text-sm">{subtitle}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-0.5">
          <span className="status-badge">
            <StatusDot
              tone={isOnline ? "ok" : "idle"}
              pulse={isOnline}
              size="sm"
            />
            {isOnline ? t("node.online") : t("node.offline")}
          </span>
          {isOnline && stats && (
            <span className="num text-xs opacity-80 sm:text-sm">
              {t("node.uptime")} {formatUptime(stats.uptime)}
            </span>
          )}
          {onShowDetails && (
            <button
              type="button"
              className="tg-btn"
              data-size="small"
              data-icon=""
              aria-label={t("node.details", { name: node.name })}
              onMouseEnter={preloadNodeDetailModal}
              onFocus={preloadNodeDetailModal}
              onClick={onShowDetails}
            >
              <Info size={14} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div className="mt-5 grid items-center gap-5 lg:grid-cols-[auto_1fr] lg:gap-7">
        <div className="num flex flex-wrap justify-center gap-5 text-center text-xs sm:gap-7 sm:text-sm">
          <div className="flex flex-col items-center gap-2">
            <RingGauge
              value={isOnline ? cpuUsage : null}
              label="CPU 占用"
              size={124}
              caption={t("node.cpu")}
            />
            <span className="opacity-80" title={node.cpu_name}>
              {node.cpu_cores} {t("node.cores")}
            </span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <LiquidGauge
              value={isOnline ? memUsage : null}
              label="内存占用"
              size={124}
              caption={t("node.mem")}
            />
            <span className="opacity-80">
              {isOnline && stats
                ? `${formatBytes(stats.ram)} / ${formatBytes(node.mem_total)}`
                : formatBytes(node.mem_total)}
            </span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <RingGauge
              value={isOnline ? diskUsage : null}
              label="硬盘占用"
              size={124}
              sweep={270}
              caption={t("node.disk")}
            />
            <span className="opacity-80">
              {isOnline && stats
                ? `${formatBytes(stats.disk)} / ${formatBytes(node.disk_total)}`
                : formatBytes(node.disk_total)}
            </span>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-2.5">
          <div className="tg-well num flex flex-wrap items-center gap-x-5 gap-y-1.5 px-4 py-3 text-xs sm:text-sm">
            <span className="font-medium opacity-75">{t("node.network")}</span>
            <span>
              <Swatch tone="sky" />
              {t("node.uploadPrefix")}{" "}
              {isOnline && stats
                ? formatBytes(stats.net_out, true)
                : t("node.notAvailable")}
            </span>
            <span>
              <Swatch tone="ok" />
              {t("node.downloadPrefix")}{" "}
              {isOnline && stats
                ? formatBytes(stats.net_in, true)
                : t("node.notAvailable")}
            </span>
            <span className="ml-auto text-xs opacity-70">
              {t("node.load")} {load}
            </span>
          </div>

          <div className="tg-well num flex flex-wrap items-center gap-x-5 gap-y-1.5 px-4 py-3 text-xs sm:text-sm">
            <span className="font-medium opacity-75">{t("node.traffic")}</span>
            <span>
              <Swatch tone="violet" />
              {t("node.uploadPrefix")}{" "}
              {stats ? formatBytes(stats.net_total_up) : t("node.notAvailable")}
            </span>
            <span>
              <Swatch tone="warn" />
              {t("node.downloadPrefix")}{" "}
              {stats
                ? formatBytes(stats.net_total_down)
                : t("node.notAvailable")}
            </span>
            {node.traffic_limit ? (
              <span className="ml-auto text-xs opacity-70">
                {formatTrafficLimit(node.traffic_limit, node.traffic_limit_type)}
              </span>
            ) : null}
          </div>

          <div className="tg-well num flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2.5 text-xs">
            <span className="opacity-75">
              {t("node.expiredAt")}{" "}
              {daysLeftStatus !== "none" ? `${expired_at} (${daysLeftText})` : expired_at}
            </span>
            {node.cpu_name && (
              <span className="ml-auto truncate max-w-full opacity-70">
                {node.cpu_name}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="tg-divider mt-5 flex flex-wrap items-center gap-2 pt-3.5">
        {tagList.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            <Tag tags={tagList} />
          </div>
        )}
        <Link
          to={`/instance/${node.uuid}`}
          className="tg-btn group ml-auto"
          data-size="small"
          onMouseEnter={preloadInstancePage}
          onFocus={preloadInstancePage}
        >
          {t("node.viewDetails")}
          <ChevronRight
            size={14}
            className="tg-chevron-nudge"
            aria-hidden="true"
          />
        </Link>
      </div>
    </Surface>
  );
}
