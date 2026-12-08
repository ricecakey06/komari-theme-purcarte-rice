import { lazy, Suspense, useCallback, useState } from "react";
import type { NodeData } from "@/types/node";
import { useProgressiveList } from "@/hooks/useLazyLoad";
import { loadNodeDetailModal } from "@/utils/preload";

const LazyNodeDetailModal = lazy(loadNodeDetailModal);

interface NodeDisplayContainerProps {
  nodes: NodeData[];
  initialCount?: number;
  batchSize?: number;
  resetKey?: string;
  children: (node: NodeData, onShowDetails: () => void) => React.ReactNode;
}

export const NodeDisplayContainer = ({
  nodes,
  initialCount = 16,
  batchSize = 12,
  resetKey,
  children,
}: NodeDisplayContainerProps) => {
  const [selectedNode, setSelectedNode] = useState<NodeData | null>(null);
  const { visibleItems, hasMore, sentinelRef } = useProgressiveList(nodes, {
    initialCount,
    batchSize,
    resetKey,
  });

  const handleClose = useCallback(() => setSelectedNode(null), []);

  return (
    <>
      <div className="tg-stagger-grid grid grid-cols-[repeat(auto-fill,minmax(18rem,1fr))] gap-4">
        {visibleItems.map((node) =>
          children(node, () => setSelectedNode(node))
        )}
      </div>
      {hasMore && (
        <div
          ref={sentinelRef}
          className="h-4 w-full"
          aria-hidden="true"
        />
      )}
      {selectedNode && (
        <Suspense fallback={null}>
          <LazyNodeDetailModal node={selectedNode} onClose={handleClose} />
        </Suspense>
      )}
    </>
  );
};
