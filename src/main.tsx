import { StrictMode, useEffect, useRef, useState, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import "./index.css";
import "@radix-ui/themes/styles.css";
import { Theme } from "@radix-ui/themes";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Header } from "@/components/sections/Header";
import { ConfigProvider, useAppConfig } from "@/config";
import { DynamicContent } from "@/components/DynamicContent";
import { useThemeManager, useTheme } from "@/hooks/useTheme";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { NodeDataProvider } from "@/contexts/NodeDataContext";
import { LiveDataProvider } from "@/contexts/LiveDataContext";
import Footer from "@/components/sections/Footer";
import Loading from "./components/loading";
import type { StatsBarProps } from "./components/sections/StatsBar";
import { useNodeListCommons } from "@/hooks/useNodeCommons";
import { useIsMobile } from "./hooks/useMobile";
import type { SiteStatus } from "./config/default";
import { initGlassAppearance, motionEnabled } from "@/glass/tier";
import { AmbientDock } from "@/features/shell/AmbientDock";
import {
  registerScrollToTop,
  setScrollOffset,
  setUiHidden,
  useBackgroundControl,
} from "@/features/background/control";
import {
  loadHitokoto,
  loadHomePage,
  loadInstancePage,
  loadNotFoundPage,
  loadPrivatePage,
  loadSettingsPanel,
} from "@/utils/preload";

const HomePage = lazy(loadHomePage);
const InstancePage = lazy(loadInstancePage);
const NotFoundPage = lazy(loadNotFoundPage);
const PrivatePage = lazy(loadPrivatePage);
const SettingsPanel = lazy(loadSettingsPanel);
const Hitokoto = lazy(() =>
  loadHitokoto().then((mod) => ({ default: mod.Hitokoto }))
);

initGlassAppearance();

const homeScrollState = {
  position: 0,
};

const AppRoutes = ({
  searchTerm,
  setSearchTerm,
  isSettingsOpen,
  setIsSettingsOpen,
  headerRef,
  headerHeight,
  footerHeight,
}: {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  isSettingsOpen: boolean;
  setIsSettingsOpen: (isOpen: boolean) => void;
  headerRef: React.RefObject<HTMLElement | null>;
  headerHeight: number;
  footerHeight: number;
}) => {
  const location = useLocation();
  const {
    loading,
    groups,
    filteredNodes,
    stats,
    selectedGroup,
    setSelectedGroup,
    handleSort,
  } = useNodeListCommons(searchTerm);
  const {
    statusCardsVisibility,
    setStatusCardsVisibility,
    statsBarStyle,
    setStatsBarStyle,
  } = useTheme();
  const { enableGroupedBar, selectedHeaderStyle, selectedFooterStyle } =
    useAppConfig();

  const statsBarProps: StatsBarProps = {
    displayOptions: statusCardsVisibility,
    setDisplayOptions: setStatusCardsVisibility,
    statsBarStyle,
    setStatsBarStyle,
    stats,
    loading,
    enableGroupedBar,
    groups,
    selectedGroup,
    onSelectGroup: setSelectedGroup,
    onSort: handleSort,
  };

  const homeViewportRef = useRef<HTMLDivElement | null>(null);
  const instanceViewportRef = useRef<HTMLDivElement | null>(null);

  const handleHomeScroll = () => {
    if (location.pathname === "/" && homeViewportRef.current) {
      const top = homeViewportRef.current.scrollTop;
      homeScrollState.position = top;
      setScrollOffset(top);
    }
  };

  const handleInstanceScroll = () => {
    if (
      location.pathname.startsWith("/instance") &&
      instanceViewportRef.current
    ) {
      setScrollOffset(instanceViewportRef.current.scrollTop);
    }
  };

  useEffect(() => {
    setUiHidden(false);
    if (location.pathname === "/") {
      registerScrollToTop(() => {
        homeViewportRef.current?.scrollTo({
          top: 0,
          behavior: motionEnabled() ? "smooth" : "auto",
        });
      });
      const timer = setTimeout(() => {
        if (homeViewportRef.current) {
          homeViewportRef.current.scrollTop = homeScrollState.position;
          setScrollOffset(homeScrollState.position);
        }
      }, 100);
      return () => {
        clearTimeout(timer);
        registerScrollToTop(null);
      };
    }

    if (location.pathname.startsWith("/instance")) {
      registerScrollToTop(() => {
        instanceViewportRef.current?.scrollTo({
          top: 0,
          behavior: motionEnabled() ? "smooth" : "auto",
        });
      });
      const frame = requestAnimationFrame(() => {
        instanceViewportRef.current?.scrollTo({ top: 0 });
        setScrollOffset(0);
      });
      return () => {
        cancelAnimationFrame(frame);
        registerScrollToTop(null);
      };
    }

    setScrollOffset(0);
    registerScrollToTop(null);
  }, [location.pathname]);

  const topPad = selectedHeaderStyle === "levitation" ? headerHeight : 0;
  const bottomPad = selectedFooterStyle === "levitation" ? footerHeight : 0;

  return (
    <>
      <Header
        ref={headerRef}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        setIsSettingsOpen={setIsSettingsOpen}
        isSettingsOpen={isSettingsOpen}
        {...statsBarProps}
      />
      <div className="flex-1 min-h-0">
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route
              path="/"
              element={
                <ScrollArea
                  className="h-full"
                  viewportRef={homeViewportRef}
                  viewportProps={{ onScroll: handleHomeScroll }}
                >
                  <div className="flex flex-col min-h-full">
                    <main
                      className="w-(--main-width) max-w-screen-2xl mx-auto h-full flex-grow"
                      style={{
                        paddingTop: topPad,
                        paddingBottom: bottomPad,
                      }}
                    >
                      <HomePage
                        searchTerm={searchTerm}
                        setSearchTerm={setSearchTerm}
                        filteredNodes={filteredNodes}
                        selectedGroup={selectedGroup}
                        setSelectedGroup={setSelectedGroup}
                        stats={stats}
                        groups={groups}
                        handleSort={handleSort}
                      />
                    </main>
                    {selectedFooterStyle === "followContent" ? (
                      <Footer isSettingsOpen={isSettingsOpen} ref={null} />
                    ) : (
                      <Suspense fallback={null}>
                        <Hitokoto />
                      </Suspense>
                    )}
                  </div>
                </ScrollArea>
              }
            />
            <Route
              path="/instance/:uuid"
              element={
                <ScrollArea
                  className="h-full"
                  viewportRef={instanceViewportRef}
                  viewportProps={{ onScroll: handleInstanceScroll }}
                >
                  <div className="flex flex-col min-h-full">
                    <main
                      className="w-(--main-width) max-w-screen-2xl h-full mx-auto flex-1"
                      style={{
                        paddingTop: topPad,
                        paddingBottom: bottomPad,
                      }}
                    >
                      <InstancePage />
                    </main>
                    {selectedFooterStyle === "followContent" ? (
                      <Footer isSettingsOpen={isSettingsOpen} ref={null} />
                    ) : (
                      <Suspense fallback={null}>
                        <Hitokoto />
                      </Suspense>
                    )}
                  </div>
                </ScrollArea>
              }
            />
            <Route
              path="*"
              element={
                <div className="flex flex-col min-h-full overflow-y-auto">
                  <main
                    className="w-(--main-width) max-w-screen-2xl h-full mx-auto flex-1"
                    style={{
                      paddingTop: topPad,
                      paddingBottom: bottomPad,
                    }}
                  >
                    <NotFoundPage />
                  </main>
                  <Suspense fallback={null}>
                    <Hitokoto />
                  </Suspense>
                  {selectedFooterStyle === "followContent" && (
                    <Footer isSettingsOpen={isSettingsOpen} ref={null} />
                  )}
                </div>
              }
            />
          </Routes>
        </Suspense>
      </div>
    </>
  );
};

export const AppContent = () => {
  const { siteStatus, mainWidth, selectedFooterStyle } = useAppConfig();
  const { uiHidden, scrollTop } = useBackgroundControl();
  const [searchTerm, setSearchTerm] = useState("");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [hasOpenedSettings, setHasOpenedSettings] = useState(false);
  const isMobile = useIsMobile();

  useEffect(() => {
    if (isSettingsOpen) {
      setHasOpenedSettings(true);
    }
  }, [isSettingsOpen]);
  const footerRef = useRef<HTMLElement | null>(null);
  const [footerHeight, setFooterHeight] = useState(0);
  const headerRef = useRef<HTMLElement | null>(null);
  const [headerHeight, setHeaderHeight] = useState(0);

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    const resizeObserver = new ResizeObserver(() => {
      setHeaderHeight(header.offsetHeight);
    });

    resizeObserver.observe(header);
    setHeaderHeight(header.offsetHeight);

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;

    const resizeObserver = new ResizeObserver(() => {
      setFooterHeight(footer.offsetHeight);
    });

    resizeObserver.observe(footer);
    setFooterHeight(footer.offsetHeight);

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    if (isSettingsOpen && !isMobile) {
      document.documentElement.style.setProperty(
        "--main-width",
        `calc(${mainWidth}vw - var(--setting-width))`
      );
    } else {
      document.documentElement.style.setProperty(
        "--main-width",
        `${mainWidth}vw`
      );
    }
  }, [isSettingsOpen, isMobile, mainWidth]);

  useEffect(() => {
    if (!uiHidden) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setUiHidden(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [uiHidden]);

  return (
    <>
      <div
        className="scroll-edge"
        data-scrolled={scrollTop > 16 && !uiHidden ? "" : undefined}
        aria-hidden="true"
      />
      <div
        className={`ui-shell grid h-dvh transition-[grid-template-columns] duration-300 ${
          isSettingsOpen && !isMobile
            ? "grid-cols-[1fr_auto]"
            : "grid-cols-[1fr]"
        } overflow-hidden`}
        data-hidden={uiHidden ? "" : undefined}
        inert={uiHidden}
      >
        <div className="flex flex-col text-sm flex-1 overflow-hidden">
          {siteStatus === "private-unauthenticated" ? (
            <>
              <Header
                isPrivate={true}
                setIsSettingsOpen={setIsSettingsOpen}
                isSettingsOpen={isSettingsOpen}
              />
              <Suspense fallback={<Loading />}>
                <div className="flex flex-col min-h-full overflow-y-auto">
                  <main className="w-(--main-width) max-w-screen-2xl h-full mx-auto flex-1">
                    <PrivatePage />
                  </main>
                  {selectedFooterStyle === "followContent" ? (
                    <Footer isSettingsOpen={isSettingsOpen} ref={null} />
                  ) : (
                    <Hitokoto />
                  )}
                </div>
              </Suspense>
            </>
          ) : (
            <AppRoutes
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              isSettingsOpen={isSettingsOpen}
              setIsSettingsOpen={setIsSettingsOpen}
              headerRef={headerRef}
              headerHeight={headerHeight}
              footerHeight={footerHeight}
            />
          )}
          {selectedFooterStyle !== "followContent" &&
            selectedFooterStyle !== "hidden" && (
              <Footer ref={footerRef} isSettingsOpen={isSettingsOpen} />
            )}
        </div>
        {hasOpenedSettings && (
          <Suspense fallback={null}>
            <SettingsPanel
              isOpen={isSettingsOpen}
              onClose={() => setIsSettingsOpen(false)}
            />
          </Suspense>
        )}
      </div>
      {uiHidden && (
        <div
          className="bg-stage-dismiss"
          onClick={() => setUiHidden(false)}
          aria-hidden="true"
        />
      )}
      <AmbientDock isSettingsOpen={isSettingsOpen} />
    </>
  );
};

const AppProviders = ({
  siteStatus,
  children,
}: {
  siteStatus: SiteStatus;
  children: React.ReactNode;
}) => {
  if (siteStatus === "private-unauthenticated") {
    return <>{children}</>;
  }
  return (
    <NodeDataProvider>
      <LiveDataProvider>{children}</LiveDataProvider>
    </NodeDataProvider>
  );
};

const App = () => {
  const themeManager = useThemeManager();
  const { siteStatus } = useAppConfig();
  const { initialReady } = useBackgroundControl();
  const location = useLocation();

  useEffect(() => {
    if (siteStatus === "private-unauthenticated") {
      void loadPrivatePage();
    } else if (location.pathname === "/") {
      void loadHomePage();
    } else if (location.pathname.startsWith("/instance")) {
      void loadInstancePage();
    } else {
      void loadNotFoundPage();
    }
  }, [siteStatus, location.pathname]);

  return (
    <ThemeProvider value={themeManager}>
      <AppProviders siteStatus={siteStatus}>
        <Theme
          appearance={themeManager.appearance}
          accentColor={themeManager.color}
          scaling="110%"
          style={{ backgroundColor: "transparent" }}
        >
          <DynamicContent>
            {initialReady ? <AppContent /> : null}
          </DynamicContent>
        </Theme>
      </AppProviders>
    </ThemeProvider>
  );
};

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ConfigProvider>
      <Router>
        <App />
      </Router>
    </ConfigProvider>
  </StrictMode>
);
