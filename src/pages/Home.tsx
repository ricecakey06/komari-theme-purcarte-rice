import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { StatsBar } from "@/components/sections/StatsBar";
import { NodeGridContainer } from "@/components/sections/NodeGrid";
import Loading from "@/components/loading";
import type { NodeData } from "@/types/node";
import { useNodeData } from "@/contexts/NodeDataContext";
import { useAppConfig } from "@/config";
import { useTheme } from "@/hooks/useTheme";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useIsMobile } from "@/hooks/useMobile";
import { useLocale } from "@/config/hooks";
import { cn } from "@/utils";
import {
  loadHostCard,
  loadNodeCompact,
  loadNodeDetailModal,
  loadNodeTable,
} from "@/utils/preload";

const NodeCompactContainer = lazy(() =>
  loadNodeCompact().then((mod) => ({ default: mod.NodeCompactContainer }))
);
const NodeTable = lazy(() =>
  loadNodeTable().then((mod) => ({ default: mod.NodeTable }))
);
const HostCard = lazy(() =>
  loadHostCard().then((mod) => ({ default: mod.HostCard }))
);
const NodeDetailModal = lazy(loadNodeDetailModal);

interface HomePageProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  filteredNodes: (NodeData & { stats?: any })[];
  selectedGroup: string;
  setSelectedGroup: (group: string) => void;
  stats: any;
  groups: string[];
  handleSort: (key: any) => void;
}

const HomePage: React.FC<HomePageProps> = ({
  searchTerm,
  setSearchTerm,
  filteredNodes,
  selectedGroup,
  setSelectedGroup,
  stats,
  groups,
  handleSort,
}) => {
  const {
    viewMode,
    statusCardsVisibility,
    setStatusCardsVisibility,
    statsBarStyle,
    setStatsBarStyle,
  } = useTheme();
  const { loading, error, refreshNodes } = useNodeData();
  const {
    enableGroupedBar,
    enableStatsBar,
    enableSwap,
    enableListItemProgressBar,
    selectTrafficProgressStyle,
    isShowStatsInHeader,
    mergeGroupsWithStats,
    primaryNodeName,
  } = useAppConfig();
  const { t } = useLocale();
  const isMobile = useIsMobile();
  const [primaryDetailNode, setPrimaryDetailNode] = useState<NodeData | null>(
    null
  );

  const hasSearchTerm = searchTerm.trim().length > 0;

  useEffect(() => {
    if (viewMode === "compact") {
      void loadNodeCompact();
    } else if (viewMode === "table") {
      void loadNodeTable();
    }
  }, [viewMode]);

  const { primaryNode, restNodes } = useMemo(() => {
    const target = primaryNodeName.trim().toLowerCase();
    if (!target) {
      return { primaryNode: null, restNodes: filteredNodes };
    }
    const found = filteredNodes.find(
      (node) =>
        node.uuid.toLowerCase() === target ||
        node.name.trim().toLowerCase() === target
    );
    if (!found) {
      return { primaryNode: null, restNodes: filteredNodes };
    }
    return {
      primaryNode: found,
      restNodes: filteredNodes.filter((node) => node.uuid !== found.uuid),
    };
  }, [filteredNodes, primaryNodeName]);

  if (loading) {
    return <Loading text={t("homePage.loadingData")} />;
  }

  const listResetKey = `${viewMode}:${selectedGroup}:${searchTerm.trim()}`;

  const renderContent = (nodesToRender: NodeData[]) => {
    if (viewMode === "grid") {
      return (
        <NodeGridContainer
          nodes={nodesToRender}
          enableSwap={enableSwap}
          selectTrafficProgressStyle={selectTrafficProgressStyle}
          resetKey={listResetKey}
        />
      );
    }
    if (viewMode === "compact") {
      return (
        <Suspense fallback={<Loading text={t("homePage.loadingData")} />}>
          <NodeCompactContainer
            nodes={nodesToRender}
            resetKey={listResetKey}
          />
        </Suspense>
      );
    }
    if (viewMode === "table") {
      return (
        <Suspense fallback={<Loading text={t("homePage.loadingData")} />}>
          <NodeTable
            nodes={nodesToRender}
            enableSwap={enableSwap}
            enableListItemProgressBar={enableListItemProgressBar}
            selectTrafficProgressStyle={selectTrafficProgressStyle}
            resetKey={listResetKey}
          />
        </Suspense>
      );
    }
    return null;
  };

  return (
    <div className="tg-stage my-4">
      {enableStatsBar && (!isShowStatsInHeader || isMobile) && (
        <StatsBar
          displayOptions={statusCardsVisibility}
          setDisplayOptions={setStatusCardsVisibility}
          statsBarStyle={statsBarStyle}
          setStatsBarStyle={setStatsBarStyle}
          stats={stats}
          loading={loading}
          isShowStatsInHeader={isShowStatsInHeader}
          enableGroupedBar={enableGroupedBar}
          groups={groups}
          selectedGroup={selectedGroup}
          onSelectGroup={setSelectedGroup}
          onSort={handleSort}
        />
      )}

      {enableGroupedBar && !mergeGroupsWithStats && (
        <Card className="flex overflow-x-auto whitespace-nowrap items-center min-w-[300px] gap-2 px-4 py-2 my-4">
          <span className="text-xs font-medium opacity-75 mr-1">
            {t("group.name")}
          </span>
          {groups?.map((group: string) => (
            <button
              key={group}
              type="button"
              className="tg-btn"
              data-size="small"
              aria-pressed={selectedGroup === group}
              onClick={() => setSelectedGroup?.(group)}
            >
              {group}
            </button>
          ))}
        </Card>
      )}

      {primaryNode && (
        <Suspense fallback={null}>
          <HostCard
            node={primaryNode}
            onShowDetails={() => setPrimaryDetailNode(primaryNode)}
          />
        </Suspense>
      )}

      <div
        key={`${viewMode}:${selectedGroup}`}
        className={cn("space-y-4", viewMode === "table" && "-mx-2 -mb-2")}
      >
        {filteredNodes.length > 0 ? (
          restNodes.length > 0 ? (
            renderContent(restNodes)
          ) : null
        ) : (
          <div className="flex flex-grow items-center justify-center">
            <Card className="w-full max-w-md">
              <CardHeader>
                <CardTitle className="text-2xl font-bold">
                  {hasSearchTerm
                    ? t("search.notFound")
                    : error
                    ? t("homePage.errorFetchingNodes")
                    : t("homePage.noNodes")}
                </CardTitle>
                <CardDescription>
                  {hasSearchTerm
                    ? t("search.tryChangingFilters")
                    : error
                    ? t("homePage.retryFetchingNodes")
                    : t("homePage.addNodesInAdmin")}
                </CardDescription>
              </CardHeader>
              <CardFooter>
                {hasSearchTerm ? (
                  <Button onClick={() => setSearchTerm("")} className="w-full">
                    {t("search.clear")}
                  </Button>
                ) : error ? (
                  <Button
                    onClick={() => void refreshNodes()}
                    className="w-full"
                  >
                    {t("search.retry")}
                  </Button>
                ) : (
                  <Button
                    onClick={() =>
                      window.open("/admin", "_blank", "noopener,noreferrer")
                    }
                    className="w-full"
                  >
                    {t("homePage.addNode")}
                  </Button>
                )}
              </CardFooter>
            </Card>
          </div>
        )}
      </div>

      {primaryDetailNode && (
        <Suspense fallback={null}>
          <NodeDetailModal
            node={primaryDetailNode}
            onClose={() => setPrimaryDetailNode(null)}
          />
        </Suspense>
      )}
    </div>
  );
};

export default HomePage;
