import type { NodeData } from "@/types/node";
import type { RpcNodeStatus } from "@/types/rpc";
import { useLocale } from "@/config/hooks";
import { formatBytes } from "@/utils";
import { Surface } from "@/glass/Surface";
import { RingGauge } from "@/viz/RingGauge";
import { LiquidGauge } from "@/viz/LiquidGauge";
import { Swatch } from "@/viz/StatusDot";

interface LiveGaugesProps {
  node: NodeData;
  stats?: RpcNodeStatus;
  isOnline: boolean;
}

/**
 * 4-panel Liquid Glass live gauge strip for the Instance details page:
 * CPU arc gauge, Memory animated liquid sphere, Disk ring gauge, and Live network + load.
 */
export function LiveGauges({ node, stats, isOnline }: LiveGaugesProps) {
  const { t } = useLocale();
  const cpuPercent = isOnline && stats ? stats.cpu : null;
  const memPercent =
    isOnline && stats && node.mem_total > 0
      ? (stats.ram / node.mem_total) * 100
      : null;
  const diskPercent =
    isOnline && stats && node.disk_total > 0
      ? (stats.disk / node.disk_total) * 100
      : null;

  return (
    <section
      aria-label="实时指标"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      data-stale={!isOnline ? "" : undefined}
    >
      <Surface className="flex min-w-0 flex-col gap-3 p-4 sm:p-5">
        <h3 className="text-xs font-medium opacity-75 sm:text-sm">
          {t("instancePage.cpu")}
        </h3>
        <div className="flex flex-col items-center gap-2">
          <RingGauge
            value={cpuPercent}
            label="CPU 占用"
            size={132}
            sweep={270}
            caption="占用"
          />
          <span className="num text-xs opacity-80 sm:text-sm">
            {node.cpu_cores} {t("node.cores")}
          </span>
          {node.cpu_name && (
            <span
              className="max-w-full truncate text-xs opacity-65"
              title={node.cpu_name}
            >
              {node.cpu_name}
            </span>
          )}
        </div>
      </Surface>

      <Surface className="flex min-w-0 flex-col gap-3 p-4 sm:p-5">
        <h3 className="text-xs font-medium opacity-75 sm:text-sm">
          {t("instancePage.mem")}
        </h3>
        <div className="flex flex-col items-center gap-2">
          <LiquidGauge
            value={memPercent}
            label="内存占用"
            size={132}
            caption="占用"
          />
          <span className="num text-xs opacity-80 sm:text-sm">
            {isOnline && stats
              ? `${formatBytes(stats.ram)} / ${formatBytes(node.mem_total)}`
              : `${t("node.notAvailable")} / ${formatBytes(node.mem_total)}`}
          </span>
          {node.swap_total > 0 && (
            <span className="num text-xs opacity-65">
              SWAP{" "}
              {isOnline && stats
                ? `${formatBytes(stats.swap)} / ${formatBytes(node.swap_total)}`
                : formatBytes(node.swap_total)}
            </span>
          )}
        </div>
      </Surface>

      <Surface className="flex min-w-0 flex-col gap-3 p-4 sm:p-5">
        <h3 className="text-xs font-medium opacity-75 sm:text-sm">
          {t("instancePage.disk")}
        </h3>
        <div className="flex flex-col items-center gap-2">
          <RingGauge
            value={diskPercent}
            label="硬盘占用"
            size={132}
            caption="已用"
          />
          <span className="num text-xs opacity-80 sm:text-sm">
            {isOnline && stats
              ? `${formatBytes(stats.disk)} / ${formatBytes(node.disk_total)}`
              : `${t("node.notAvailable")} / ${formatBytes(node.disk_total)}`}
          </span>
        </div>
      </Surface>

      <Surface className="flex min-w-0 flex-col gap-3 p-4 sm:p-5">
        <h3 className="text-xs font-medium opacity-75 sm:text-sm">
          {t("instancePage.realtimeNetwork")}
        </h3>
        <dl className="num flex flex-1 flex-col justify-center gap-3">
          <div>
            <dt className="text-xs opacity-75">
              <Swatch tone="sky" />
              {t("chart.upload")}
            </dt>
            <dd className="mt-0.5 text-lg font-semibold sm:text-xl">
              {isOnline && stats
                ? formatBytes(stats.net_out, true)
                : t("node.notAvailable")}
            </dd>
          </div>
          <div>
            <dt className="text-xs opacity-75">
              <Swatch tone="ok" />
              {t("chart.download")}
            </dt>
            <dd className="mt-0.5 text-lg font-semibold sm:text-xl">
              {isOnline && stats
                ? formatBytes(stats.net_in, true)
                : t("node.notAvailable")}
            </dd>
          </div>
          <div className="tg-divider pt-2 text-xs opacity-75 flex flex-wrap justify-between gap-2">
            <span>
              {t("instancePage.load")}{" "}
              {isOnline && stats
                ? `${stats.load.toFixed(2)} / ${stats.load5.toFixed(2)}`
                : t("node.notAvailable")}
            </span>
            <span>
              TCP {isOnline && stats ? stats.connections : "—"}
            </span>
          </div>
        </dl>
      </Surface>
    </section>
  );
}
