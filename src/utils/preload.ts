/**
 * Centralized dynamic chunk loaders shared by React.lazy() and hover/focus intent
 * prefetchers so chunks remain deduplicated and warm up cleanly before interaction.
 */
export const loadHomePage = () => import("@/pages/Home");
export const loadInstancePage = () => import("@/pages/instance");
export const loadNotFoundPage = () => import("@/pages/NotFound");
export const loadPrivatePage = () => import("@/pages/Private");

export const loadSettingsPanel = () =>
  import("@/components/settings/SettingsPanel");
export const loadNodeDetailModal = () =>
  import("@/components/sections/NodeDetailModal");
export const loadNodeCompact = () =>
  import("@/components/sections/NodeCompact");
export const loadNodeTable = () => import("@/components/sections/NodeTable");
export const loadHostCard = () => import("@/components/sections/HostCard");
export const loadStatsBar = () => import("@/components/sections/StatsBar");

export const loadSeasonalParticles = () =>
  import("@/features/particles/SeasonalParticles");
export const loadHitokoto = () => import("@/features/hitokoto/Hitokoto");

export const loadInstanceInfo = () => import("@/pages/instance/Instance");
export const loadPingChart = () => import("@/pages/instance/PingChart");
export const loadLoadCharts = () => import("@/pages/instance/LoadCharts");

export function preloadInstancePage() {
  void loadInstancePage();
}

export function preloadSettingsPanel() {
  void loadSettingsPanel();
}

export function preloadNodeDetailModal() {
  void loadNodeDetailModal();
}
