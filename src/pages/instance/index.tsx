import { useState, useEffect, lazy, Suspense, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useNodeData } from "@/contexts/NodeDataContext";
import { useLiveData } from "@/contexts/LiveDataContext";
import type { NodeData } from "@/types/node";
import { ArrowLeft } from "lucide-react";
import Instance from "./Instance";
import { LiveGauges } from "./LiveGauges";
const LoadCharts = lazy(() => import("./LoadCharts"));
const PingChart = lazy(() => import("./PingChart"));
import Loading from "@/components/loading";
import Flag from "@/components/sections/Flag";
import { useAppConfig } from "@/config";
import { useIsMobile } from "@/hooks/useMobile";
import { useLocale } from "@/config/hooks";
import { Card } from "@/components/ui/card";
import { Glass } from "@/glass/Glass";
import { StatusDot } from "@/viz/StatusDot";

const InstancePage = () => {
  const { uuid } = useParams<{ uuid: string }>();
  const navigate = useNavigate();
  const { nodes: staticNodes, loading: nodesLoading } = useNodeData();
  const { liveData } = useLiveData();
  const [staticNode, setStaticNode] = useState<NodeData | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [chartType, setChartType] = useState<"load" | "ping">("load");
  const [displayedChartType, setDisplayedChartType] = useState<"load" | "ping">(
    "load"
  );
  const [chartAnimationState, setChartAnimationState] = useState<
    "idle" | "fading-out" | "fading-in"
  >("fading-in");
  const [loadHours, setLoadHours] = useState<number>(0);
  const [pingHours, setPingHours] = useState<number>(1);
  const {
    enableInstanceDetail,
    enablePingChart,
    enableDetailGauges,
    publicSettings,
  } = useAppConfig();
  const isMobile = useIsMobile();
  const { t } = useLocale();

  const maxRecordPreserveTime = publicSettings?.record_preserve_time || 0;
  const maxPingRecordPreserveTime =
    publicSettings?.ping_record_preserve_time || 24;

  const timeRanges = useMemo(() => {
    return [
      { label: t("instancePage.live"), hours: 0 },
      { label: t("instancePage.hours", { count: 1 }), hours: 1 },
      { label: t("instancePage.hours", { count: 4 }), hours: 4 },
      { label: t("instancePage.days", { count: 1 }), hours: 24 },
      { label: t("instancePage.days", { count: 7 }), hours: 168 },
      { label: t("instancePage.days", { count: 30 }), hours: 720 },
    ];
  }, [t]);

  const pingTimeRanges = useMemo(() => {
    const filtered = timeRanges.filter(
      (range) => range.hours !== 0 && range.hours <= maxPingRecordPreserveTime
    );

    if (maxPingRecordPreserveTime > 720) {
      const dynamicLabel =
        maxPingRecordPreserveTime % 24 === 0
          ? t("instancePage.days", {
              count: Math.floor(maxPingRecordPreserveTime / 24),
            })
          : t("instancePage.hours", { count: maxPingRecordPreserveTime });
      filtered.push({
        label: dynamicLabel,
        hours: maxPingRecordPreserveTime,
      });
    }

    return filtered;
  }, [timeRanges, maxPingRecordPreserveTime, t]);

  const loadTimeRanges = useMemo(() => {
    const filtered = timeRanges.filter(
      (range) => range.hours <= maxRecordPreserveTime
    );
    if (maxRecordPreserveTime > 720) {
      const dynamicLabel =
        maxRecordPreserveTime % 24 === 0
          ? t("instancePage.days", {
              count: Math.floor(maxRecordPreserveTime / 24),
            })
          : t("instancePage.hours", { count: maxRecordPreserveTime });
      filtered.push({
        label: dynamicLabel,
        hours: maxRecordPreserveTime,
      });
    }

    return filtered;
  }, [timeRanges, maxRecordPreserveTime, t]);

  useEffect(() => {
    if (Array.isArray(staticNodes)) {
      const foundNode = staticNodes.find((n: NodeData) => n.uuid === uuid);
      setStaticNode(foundNode || null);
    }
  }, [staticNodes, uuid]);

  useEffect(() => {
    setIsReady(false);
  }, [uuid]);

  const stats = useMemo(() => {
    if (!staticNode || !liveData) return undefined;
    return liveData[staticNode.uuid];
  }, [staticNode, liveData]);

  const node = staticNode;
  const isOnline = stats?.online ?? false;

  useEffect(() => {
    if (nodesLoading) {
      setIsReady(false);
      return;
    }

    if (!node) {
      return;
    }

    const timer = setTimeout(() => setIsReady(true), 200);

    return () => clearTimeout(timer);
  }, [node, nodesLoading]);

  useEffect(() => {
    if (chartType === displayedChartType) {
      if (chartAnimationState === "fading-in") {
        const timer = setTimeout(() => setChartAnimationState("idle"), 300);
        return () => clearTimeout(timer);
      }
      return;
    }

    setChartAnimationState("fading-out");

    const outTimer = setTimeout(() => {
      setDisplayedChartType(chartType);
      setChartAnimationState("fading-in");
    }, 200);

    return () => clearTimeout(outTimer);
  }, [chartType, displayedChartType, chartAnimationState]);

  const handleChartTypeChange = (nextType: "load" | "ping") => {
    if (nextType === chartType || chartAnimationState === "fading-out") {
      return;
    }
    setChartType(nextType);
  };

  if (!node || !staticNode) {
    if (nodesLoading) {
      return (
        <div className="flex items-center justify-center h-full">
          <Loading text={t("instancePage.loadingNodeInfo")} />
        </div>
      );
    }
    return (
      <div className="flex items-center justify-center h-full">
        {t("instancePage.nodeNotFound")}
      </div>
    );
  }

  if (!isReady) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loading
          text={t("instancePage.enteringNodeDetails")}
          className={!nodesLoading ? "fade-out" : ""}
        />
      </div>
    );
  }

  return (
    <div className="tg-stage space-y-4 my-4 @container">
      <Card className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            className="tg-btn flex-shrink-0"
            data-icon=""
            aria-label="返回"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={16} aria-hidden="true" />
          </button>
          <div className="flex items-center gap-2 min-w-0">
            <Flag flag={node.region} />
            <span className="text-lg md:text-2xl font-semibold tracking-tight truncate">
              {node.name}
            </span>
          </div>
          <span className="status-badge flex-shrink-0">
            <StatusDot
              tone={isOnline ? "ok" : "idle"}
              pulse={isOnline}
              size="sm"
            />
            {isOnline ? t("node.online") : t("node.offline")}
          </span>
        </div>
      </Card>

      {enableDetailGauges && (
        <LiveGauges node={node} stats={stats} isOnline={isOnline} />
      )}

      {enableInstanceDetail && node && <Instance node={node} />}

      <div className="flex flex-col items-center w-full space-y-3">
        <Glass shape="capsule" refract className="p-1.5">
          <div className="flex justify-center gap-1.5">
            <button
              type="button"
              className="tg-btn"
              data-size="small"
              data-variant={chartType === "load" ? undefined : "ghost"}
              aria-pressed={chartType === "load"}
              onClick={() => handleChartTypeChange("load")}
            >
              {t("instancePage.optionLoad")}
            </button>
            {enablePingChart && (
              <button
                type="button"
                className="tg-btn"
                data-size="small"
                data-variant={chartType === "ping" ? undefined : "ghost"}
                aria-pressed={chartType === "ping"}
                onClick={() => handleChartTypeChange("ping")}
              >
                {t("instancePage.optionPing")}
              </button>
            )}
          </div>
        </Glass>

        <Glass
          shape="capsule"
          refract
          className={`p-1.5 ${isMobile ? "w-full" : ""}`}
        >
          {chartType === "load" ? (
            <div className="flex gap-1.5 overflow-x-auto whitespace-nowrap">
              {loadTimeRanges.map((range) => (
                <button
                  key={range.label}
                  type="button"
                  className="tg-btn"
                  data-size="small"
                  data-variant={loadHours === range.hours ? undefined : "ghost"}
                  aria-pressed={loadHours === range.hours}
                  onClick={() => setLoadHours(range.hours)}
                >
                  {range.label}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex gap-1.5 overflow-x-auto whitespace-nowrap">
              {pingTimeRanges.map((range) => (
                <button
                  key={range.label}
                  type="button"
                  className="tg-btn"
                  data-size="small"
                  data-variant={pingHours === range.hours ? undefined : "ghost"}
                  aria-pressed={pingHours === range.hours}
                  onClick={() => setPingHours(range.hours)}
                >
                  {range.label}
                </button>
              ))}
            </div>
          )}
        </Glass>
      </div>

      <div
        key={displayedChartType}
        className={
          chartAnimationState === "fading-out"
            ? "tg-stage opacity-0 transition-opacity duration-150"
            : "tg-stage"
        }
      >
        <Suspense
          fallback={
            <div className="flex items-center justify-center h-96">
              <Loading text={t("chart.loading")} />
            </div>
          }
        >
          {displayedChartType === "load" && staticNode ? (
            <LoadCharts
              node={staticNode}
              hours={loadHours}
              liveData={stats}
              isOnline={isOnline}
            />
          ) : displayedChartType === "ping" && staticNode ? (
            <PingChart node={staticNode} hours={pingHours} />
          ) : null}
        </Suspense>
      </div>
    </div>
  );
};

export default InstancePage;
