import { ArrowUp, Eye, EyeOff, Images, RefreshCw } from "lucide-react";
import { Glass } from "@/glass/Glass";
import { motionEnabled } from "@/glass/tier";
import { useAppConfig, useLocale } from "@/config/hooks";
import { useIsMobile } from "@/hooks/useMobile";
import { useTheme } from "@/hooks/useTheme";
import {
  refreshBackground,
  setUiHidden,
  triggerScrollToTop,
  useBackgroundControl,
} from "../background/control";
import { canRefreshBackground } from "../background/sources";

interface AmbientDockProps {
  isSettingsOpen?: boolean;
}

/**
 * Floating Liquid Glass dock at the bottom-right corner for wallpaper and viewport actions:
 * random background refresh, pure wallpaper viewing mode toggle, and back-to-top.
 */
export function AmbientDock({ isSettingsOpen = false }: AmbientDockProps) {
  const config = useAppConfig();
  const { t } = useLocale();
  const isMobile = useIsMobile();
  const { appearance } = useTheme();
  const { uiHidden, loading: bgLoading, scrollTop } = useBackgroundControl();

  if (!config.enableAmbientDock) return null;

  const canRefreshBg =
    !config.enableVideoBackground &&
    canRefreshBackground({
      mode: config.backgroundMode,
      apiUrl: config.backgroundApiUrl,
      apiUrlMobile: config.backgroundApiUrlMobile,
      appearance,
      isMobile,
    });

  const showTop = scrollTop > 320;
  const rightOffset =
    isSettingsOpen && !isMobile ? "calc(var(--setting-width) + 1.25rem)" : "1.25rem";

  const scrollToTop = (button: HTMLButtonElement) => {
    button.blur();
    triggerScrollToTop(motionEnabled());
  };

  if (uiHidden) {
    return (
      <Glass
        shape="capsule"
        refract
        className="ambient-dock bg-stage-bar fixed bottom-5 z-40 flex items-center gap-1.5 p-1.5"
        style={{ right: rightOffset }}
        role="toolbar"
        aria-label={t("ambient._")}
      >
        {canRefreshBg && (
          <button
            type="button"
            className="tg-btn"
            data-size="small"
            disabled={bgLoading}
            onClick={refreshBackground}
          >
            {bgLoading ? (
              <RefreshCw
                size={14}
                className="tg-spinning"
                aria-hidden="true"
              />
            ) : (
              <Images size={14} aria-hidden="true" />
            )}
            {t("ambient.refreshBackgroundText")}
          </button>
        )}
        <button
          type="button"
          className="tg-btn"
          data-size="small"
          onClick={() => setUiHidden(false)}
        >
          <Eye size={14} aria-hidden="true" />
          {t("ambient.showUi")}
        </button>
      </Glass>
    );
  }

  return (
    <Glass
      shape="capsule"
      refract
      className="ambient-dock fixed bottom-5 z-30 flex items-center gap-1 p-1.5"
      style={{ right: rightOffset }}
      role="toolbar"
      aria-label={t("ambient._")}
    >
      {canRefreshBg && (
        <button
          type="button"
          className="tg-btn"
          data-icon=""
          aria-label={t("ambient.refreshBackground")}
          title={t("ambient.refreshBackground")}
          disabled={bgLoading}
          onClick={refreshBackground}
        >
          {bgLoading ? (
            <RefreshCw size={15} className="tg-spinning" aria-hidden="true" />
          ) : (
            <Images size={15} aria-hidden="true" />
          )}
        </button>
      )}
      <button
        type="button"
        className="tg-btn"
        data-icon=""
        aria-label={t("ambient.hideUi")}
        title={t("ambient.hideUi")}
        onClick={() => setUiHidden(true)}
      >
        <EyeOff size={15} aria-hidden="true" />
      </button>
      <button
        type="button"
        className="tg-btn dock-top"
        data-icon=""
        data-visible={showTop ? "" : undefined}
        tabIndex={showTop ? 0 : -1}
        aria-hidden={!showTop}
        aria-label={t("ambient.backToTop")}
        title={t("ambient.backToTop")}
        onClick={(event) => scrollToTop(event.currentTarget)}
      >
        <ArrowUp size={16} aria-hidden="true" />
      </button>
    </Glass>
  );
}
