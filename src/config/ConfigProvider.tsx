import { type ReactNode, useEffect, useState, useMemo, useCallback } from "react";
import type { PublicInfo } from "@/types/node.d";
import { ConfigContext } from "./ConfigContext";
import { DEFAULT_CONFIG, type ConfigOptions, type SiteStatus } from "./default";
import { apiService, getWsService } from "@/services/api";
import Loading from "@/components/loading";
import { defaultTexts, otherTexts } from "./locales";
import { mergeTexts, deepMerge } from "@/utils/localeUtils";
import { useBackgroundControl } from "@/features/background/control";
import { motionEnabled } from "@/glass/tier";

const SPLASH_FADE_MS = 240;

interface ConfigProviderProps {
  children: ReactNode;
}

function normalizeThemeSettings(
  raw: Record<string, unknown> | null | undefined,
  sitename?: string
): ConfigOptions {
  const settings = (raw ?? {}) as Partial<ConfigOptions> & {
    backagroundAlignment?: string;
  };
  const backgroundAlignment =
    settings.backgroundAlignment ??
    settings.backagroundAlignment ??
    DEFAULT_CONFIG.backgroundAlignment;

  return {
    ...DEFAULT_CONFIG,
    ...settings,
    backgroundAlignment,
    titleText:
      settings.titleText || sitename || DEFAULT_CONFIG.titleText,
  };
}

/**
 * 配置提供者组件，用于将 Komari 站点配置与主题配置传递给子组件。
 */
export function ConfigProvider({ children }: ConfigProviderProps) {
  const [publicSettings, setPublicSettings] = useState<PublicInfo | null>(null);
  const [config, setConfig] = useState<ConfigOptions | null>(null);
  const [siteStatus, setSiteStatus] = useState<SiteStatus>("public");
  const [previewConfig, setPreviewConfig] =
    useState<Partial<ConfigOptions> | null>(null);
  const [configReady, setConfigReady] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const { initialReady } = useBackgroundControl();

  const loadConfig = useCallback(async () => {
    let mergedConfig = DEFAULT_CONFIG;
    try {
      const { status, publicInfo } = await apiService.checkSiteStatus();
      setSiteStatus(status);
      setPublicSettings(publicInfo);

      mergedConfig = publicInfo
        ? normalizeThemeSettings(
            publicInfo.theme_settings as Record<string, unknown> | null,
            publicInfo.sitename
          )
        : DEFAULT_CONFIG;

      // Initialize RPC before mounting children so initial node requests use RPC when supported.
      if (mergedConfig.enableJsonRPC2Api) {
        const versionInfo = await apiService.getVersion();
        if (versionInfo && versionInfo.version) {
          const match = versionInfo.version.match(/(\d+)\.(\d+)\.(\d+)/);
          if (match) {
            const [, major, minor, patch] = match.map(Number);
            if (
              major > 1 ||
              (major === 1 && minor > 0) ||
              (major === 1 && minor === 0 && patch >= 7)
            ) {
              apiService.useRpc = true;
              getWsService().useRpc = true;
            }
          }
        }
      }
    } catch (error) {
      console.error("Failed to initialize site:", error);
      mergedConfig = DEFAULT_CONFIG;
      setSiteStatus("private-unauthenticated");
    } finally {
      setConfig(mergedConfig);
      setConfigReady(true);
    }
  }, []);

  useEffect(() => {
    void loadConfig();
  }, [loadConfig]);

  const activeConfig = useMemo(() => {
    const base = config || DEFAULT_CONFIG;
    if (!previewConfig) return base;
    return {
      ...base,
      ...previewConfig,
      titleText:
        previewConfig.titleText !== undefined
          ? previewConfig.titleText ||
            publicSettings?.sitename ||
            DEFAULT_CONFIG.titleText
          : base.titleText,
    };
  }, [config, previewConfig, publicSettings?.sitename]);

  const texts = useMemo(() => {
    const baseTexts = activeConfig.customTexts
      ? mergeTexts(defaultTexts, activeConfig.customTexts)
      : defaultTexts;
    return deepMerge(baseTexts, otherTexts);
  }, [activeConfig.customTexts]);

  const updatePreviewConfig = useCallback(
    (newConfig: Partial<ConfigOptions>) => {
      setPreviewConfig(newConfig);
    },
    []
  );

  const reloadConfig = useCallback(async () => {
    await loadConfig();
  }, [loadConfig]);

  const appReady = configReady && Boolean(config) && initialReady;

  useEffect(() => {
    if (!appReady || !showSplash) return;
    if (!motionEnabled()) {
      setShowSplash(false);
      return;
    }
    const timer = window.setTimeout(() => setShowSplash(false), SPLASH_FADE_MS);
    return () => window.clearTimeout(timer);
  }, [appReady, showSplash]);

  const expectsImage =
    Boolean(config) &&
    !config?.enableVideoBackground &&
    ((config?.backgroundMode === "api" &&
      Boolean(
        config.backgroundApiUrl.trim() ||
          config.backgroundApiUrlMobile.trim() ||
          config.backgroundImage.trim() ||
          config.backgroundImageMobile.trim()
      )) ||
      (config?.backgroundMode === "image" &&
        Boolean(
          config.backgroundImage.trim() || config.backgroundImageMobile.trim()
        )));
  const splashText =
    !configReady || !config
      ? "加载配置中..."
      : expectsImage
      ? "加载背景图片中..."
      : "加载配置中...";

  return (
    <>
      {configReady && config ? (
        <ConfigContext.Provider
          value={{
            ...activeConfig,
            publicSettings,
            siteStatus,
            texts,
            previewConfig,
            updatePreviewConfig,
            reloadConfig,
          }}
        >
          {children}
        </ConfigContext.Provider>
      ) : null}
      {showSplash && (
        <div
          className="boot-splash"
          data-leaving={appReady ? "" : undefined}
          aria-busy={!appReady}
        >
          <Loading text={splashText} />
        </div>
      )}
    </>
  );
}
