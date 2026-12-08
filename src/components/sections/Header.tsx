import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Search,
  Grid3X3,
  Table2,
  Rows3,
  Moon,
  Sun,
  SunMoon,
  CircleUserIcon,
  Menu,
} from "lucide-react";
import { forwardRef, lazy, Suspense, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAppConfig } from "@/config";
import { useTheme } from "@/hooks/useTheme";
import { useIsMobile } from "@/hooks/useMobile";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLocale } from "@/config/hooks";

import type { StatsBarProps } from "../sections/StatsBar";
import EditButton from "../settings/EditButton";
import { Card } from "../ui/card";
import { Glass } from "@/glass/Glass";
import { StatusDot } from "@/viz/StatusDot";
import { DisplaySettings } from "@/features/shell/DisplaySettings";
import { cn } from "@/utils";
import { loadStatsBar } from "@/utils/preload";

const HeaderStatsBar = lazy(() =>
  loadStatsBar().then((mod) => ({ default: mod.StatsBar }))
);

interface HeaderProps extends Partial<StatsBarProps> {
  isPrivate?: boolean;
  searchTerm?: string;
  setSearchTerm?: (term: string) => void;
  setIsSettingsOpen?: (isOpen: boolean) => void;
  isSettingsOpen?: boolean;
}

const ViewModeIcons = {
  grid: Grid3X3,
  compact: Rows3,
  table: Table2,
};

const ThemeIcons = {
  light: Sun,
  dark: Moon,
  system: SunMoon,
};

const ViewMenuItems = ({
  setViewMode,
}: {
  setViewMode: (mode: "grid" | "compact" | "table") => void;
}) => {
  const { t } = useLocale();
  return (
    <>
      <DropdownMenuItem onClick={() => setViewMode("grid")}>
        <Grid3X3 className="size-4 mr-2 text-primary" />
        <span>{t("header.grid")}</span>
      </DropdownMenuItem>
      <DropdownMenuItem onClick={() => setViewMode("compact")}>
        <Rows3 className="size-4 mr-2 text-primary" />
        <span>{t("header.compact")}</span>
      </DropdownMenuItem>
      <DropdownMenuItem onClick={() => setViewMode("table")}>
        <Table2 className="size-4 mr-2 text-primary" />
        <span>{t("header.table")}</span>
      </DropdownMenuItem>
    </>
  );
};

const ThemeMenuItems = ({
  setAppearance,
}: {
  setAppearance: (appearance: "light" | "dark" | "system") => void;
}) => {
  const { t } = useLocale();
  return (
    <>
      <DropdownMenuItem onClick={() => setAppearance("light")}>
        <Sun className="size-4 mr-2 text-primary" />
        <span>{t("header.lightMode")}</span>
      </DropdownMenuItem>
      <DropdownMenuItem onClick={() => setAppearance("dark")}>
        <Moon className="size-4 mr-2 text-primary" />
        <span>{t("header.darkMode")}</span>
      </DropdownMenuItem>
      <DropdownMenuItem onClick={() => setAppearance("system")}>
        <SunMoon className="size-4 mr-2 text-primary" />
        <span>{t("header.systemMode")}</span>
      </DropdownMenuItem>
    </>
  );
};

const ViewModeSwitcher = ({ isMobile }: { isMobile?: boolean }) => {
  const { viewMode, setViewMode } = useTheme();
  const { t } = useLocale();
  const Icon = ViewModeIcons[viewMode];

  if (isMobile) {
    return (
      <DropdownMenuSub>
        <DropdownMenuSubTrigger>
          <Icon className="size-4 mr-2 text-primary" />
          <span>{t("header.toggleView")}</span>
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent>
          <ViewMenuItems setViewMode={setViewMode} />
        </DropdownMenuSubContent>
      </DropdownMenuSub>
    );
  }

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="tg-btn"
          data-icon=""
          aria-label={t("header.toggleView")}
          title={t("header.toggleView")}
        >
          <span key={viewMode} className="tg-icon-swap">
            <Icon className="size-4" aria-hidden="true" />
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <ViewMenuItems setViewMode={setViewMode} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

const ThemeSwitcher = ({ isMobile }: { isMobile?: boolean }) => {
  const { appearance, rawAppearance, setAppearance } = useTheme();
  const { t } = useLocale();
  const Icon = ThemeIcons[rawAppearance];

  if (isMobile) {
    return (
      <DropdownMenuSub>
        <DropdownMenuSubTrigger>
          <Icon className="size-4 mr-2 text-primary" />
          <span>{t("header.toggleTheme")}</span>
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent>
          <ThemeMenuItems setAppearance={setAppearance} />
        </DropdownMenuSubContent>
      </DropdownMenuSub>
    );
  }

  const nextScheme = appearance === "dark" ? "light" : "dark";
  const label =
    appearance === "dark" ? t("header.lightMode") : t("header.darkMode");

  return (
    <button
      type="button"
      className="tg-btn"
      data-icon=""
      aria-label={label}
      title={label}
      onClick={() => setAppearance(nextScheme)}
    >
      <span key={appearance} className="tg-icon-swap">
        {appearance === "dark" ? (
          <Sun className="size-4" aria-hidden="true" />
        ) : (
          <Moon className="size-4" aria-hidden="true" />
        )}
      </span>
    </button>
  );
};

const AdminButton = ({ isMobile }: { isMobile?: boolean }) => {
  const { t } = useLocale();
  const { enableAdminButton } = useAppConfig();

  if (!enableAdminButton) return null;

  if (isMobile) {
    return (
      <DropdownMenuItem asChild>
        <a
          href="/admin"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center"
        >
          <CircleUserIcon className="size-4 mr-2 text-primary" />
          <span>{t("header.admin")}</span>
        </a>
      </DropdownMenuItem>
    );
  }

  return (
    <a
      href="/admin"
      target="_blank"
      rel="noopener noreferrer"
      className="tg-btn"
      data-icon=""
      aria-label={t("header.admin")}
      title={t("header.admin")}
    >
      <CircleUserIcon className="size-4" aria-hidden="true" />
    </a>
  );
};

const SearchBar = ({
  isMobile,
  searchTerm,
  setSearchTerm,
}: {
  isMobile?: boolean;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
}) => {
  const { t } = useLocale();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { enableSearchButton } = useAppConfig();

  if (!enableSearchButton || searchTerm === undefined || !setSearchTerm) {
    return null;
  }

  if (isMobile) {
    return (
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="tg-btn relative"
            data-icon=""
            aria-label={t("search._")}
          >
            <Search className="size-4" aria-hidden="true" />
            {searchTerm && (
              <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-(--accent-indicator)" />
            )}
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="w-[90vw] translate-x-[5vw] max-w-screen-2xl"
        >
          <div className="p-2">
            <Input
              type="search"
              placeholder={t("search.placeholder")}
              className="w-full"
              value={searchTerm}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setSearchTerm(e.target.value)
              }
            />
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <>
      <div
        className={`flex items-center transition-all duration-300 ease-in-out overflow-hidden transform ${
          isSearchOpen ? "w-44 opacity-100" : "w-0 opacity-0"
        }`}
      >
        <Input
          type="search"
          placeholder={t("search.placeholder")}
          className={`h-8 rounded-full transition-all duration-300 ease-in-out ${
            !isSearchOpen && "invisible"
          }`}
          value={searchTerm}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setSearchTerm(e.target.value)
          }
        />
      </div>
      <button
        type="button"
        className="tg-btn relative"
        data-icon=""
        aria-label={t("search._")}
        title={t("search._")}
        onClick={() => setIsSearchOpen(!isSearchOpen)}
      >
        <Search className="size-4" aria-hidden="true" />
        {searchTerm && (
          <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-(--accent-indicator)" />
        )}
      </button>
    </>
  );
};

export const Header = forwardRef<HTMLElement, HeaderProps>((props, ref) => {
  const {
    isPrivate,
    searchTerm,
    setSearchTerm,
    setIsSettingsOpen,
    isSettingsOpen,
    stats,
  } = props;
  const location = useLocation();
  const isInstancePage = location.pathname.startsWith("/instance");
  const {
    selectedHeaderStyle,
    enableLiquidGlass,
    enableTitle,
    titleText,
    enableLogo,
    logoUrl,
    isShowStatsInHeader,
    siteStatus,
    isShowConfigEditButtonInLogined,
  } = useAppConfig();
  const isMobile = useIsMobile();

  useEffect(() => {
    if (titleText) {
      document.title = titleText;
    }
  }, [titleText]);

  const totalCount = stats?.totalCount ?? 0;
  const onlineCount = stats?.onlineCount ?? 0;
  const fleetHealthy = totalCount > 0 && onlineCount === totalCount;

  const innerContent = (
    <div
      className={cn(
        "flex items-center justify-between gap-2 w-full",
        enableLiquidGlass && selectedHeaderStyle === "levitation"
          ? "px-4 py-1.5 sm:px-5"
          : "w-(--main-width) max-w-screen-2xl py-2"
      )}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {!isPrivate && totalCount > 0 && (
          <StatusDot
            tone={fleetHealthy ? "ok" : "warn"}
            pulse={fleetHealthy}
            size="sm"
          />
        )}
        <Link
          to="/"
          className="flex items-center gap-2 text-lg sm:text-xl font-bold tracking-tight min-w-0 truncate"
        >
          {enableLogo && logoUrl && (
            <img
              src={logoUrl}
              alt="logo"
              decoding="async"
              className="h-7 w-auto shrink-0"
            />
          )}
          {enableTitle && <span className="truncate">{titleText}</span>}
        </Link>
      </div>

      {!isInstancePage && isShowStatsInHeader && !isMobile && !isPrivate && (
        <div className="flex-1 flex justify-center min-w-0">
          <Suspense fallback={null}>
            <HeaderStatsBar {...(props as Required<StatsBarProps>)} />
          </Suspense>
        </div>
      )}

      <div className="flex items-center gap-1.5 shrink-0">
        {isMobile ? (
          <>
            {!isInstancePage && !isPrivate && (
              <SearchBar
                isMobile
                searchTerm={searchTerm!}
                setSearchTerm={setSearchTerm!}
              />
            )}
            <DisplaySettings />
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="relative group size-8.5 rounded-full"
                >
                  <Menu className="size-4 transition-transform duration-300 group-data-[state=open]:rotate-180" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {!isInstancePage && !isPrivate && <ViewModeSwitcher isMobile />}
                <ThemeSwitcher isMobile />
                <AdminButton isMobile />
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        ) : (
          <>
            {!isInstancePage && !isPrivate && (
              <>
                <SearchBar
                  searchTerm={searchTerm!}
                  setSearchTerm={setSearchTerm!}
                />
                <ViewModeSwitcher />
              </>
            )}
            <ThemeSwitcher />
            <DisplaySettings />
            <AdminButton />
          </>
        )}

        {isShowConfigEditButtonInLogined &&
          (siteStatus === "authenticated" ||
            siteStatus === "private-authenticated") && (
            <EditButton
              onClick={() => setIsSettingsOpen && setIsSettingsOpen(true)}
            />
          )}
      </div>
    </div>
  );

  if (enableLiquidGlass && selectedHeaderStyle === "levitation") {
    return (
      <header
        ref={ref}
        className="fixed top-0 left-0 right-0 z-20 flex justify-center pt-3 px-2 pointer-events-none"
        style={{
          right: isSettingsOpen && !isMobile ? "var(--setting-width)" : "0",
        }}
      >
        <Glass
          shape="capsule"
          refract
          className="glass-bar tg-bar-enter pointer-events-auto w-(--main-width) max-w-screen-2xl min-h-12 flex items-center"
        >
          {innerContent}
        </Glass>
      </header>
    );
  }

  return (
    <header
      ref={ref}
      className={cn(
        selectedHeaderStyle === "levitation" ? "fixed" : "sticky",
        "top-0 left-0 right-0 flex z-20"
      )}
      style={{
        right: isSettingsOpen && !isMobile ? "var(--setting-width)" : "0",
      }}
    >
      <Card className="rounded-none! w-full flex items-center justify-center">
        {innerContent}
      </Card>
    </header>
  );
});

Header.displayName = "Header";
