import { useEffect, useState, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ChevronRight, X } from "lucide-react";
import { useAppConfig, useLocale } from "@/config/hooks";
import type { ConfigOptions } from "@/config/default";
import { DEFAULT_CONFIG } from "@/config/default";
import { defaultTexts } from "@/config/locales";
import { apiService } from "@/services/api";
import SettingItem from "./SettingItem";
import CustomTextsEditor from "./CustomTextsEditor";
import { useIsMobile } from "@/hooks/useMobile";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import bundledThemeMeta from "../../../komari-theme.json";

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const FALLBACK_SCHEMA = bundledThemeMeta.configuration.data;

const SettingsPanel = ({ isOpen, onClose }: SettingsPanelProps) => {
  const { t } = useLocale();
  const config = useAppConfig();
  const { publicSettings, updatePreviewConfig, reloadConfig } = config;
  const [settingsConfig, setSettingsConfig] = useState<any[]>(FALLBACK_SCHEMA);
  const [editingConfig, setEditingConfig] = useState<Partial<ConfigOptions>>(
    {}
  );
  const [currentPage, setCurrentPage] = useState("main");
  const [customTextsPage, setCustomTextsPage] = useState("main");
  const [isPreviewing, setIsPreviewing] = useState(true);
  const isMobile = useIsMobile();
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const toastId = useRef<string | number | null>(null);

  useEffect(() => {
    const fetchSettingsConfig = async () => {
      if (publicSettings?.theme) {
        try {
          const response = await fetch(
            `/themes/${publicSettings.theme}/komari-theme.json`
          );
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          const data = await response.json();
          if (Array.isArray(data?.configuration?.data)) {
            setSettingsConfig(data.configuration.data);
            return;
          }
        } catch (error) {
          console.warn(t("setting.fetchError"), error);
        }
      }
      setSettingsConfig(FALLBACK_SCHEMA);
    };

    void fetchSettingsConfig();
  }, [publicSettings?.theme, t]);

  useEffect(() => {
    setEditingConfig(
      (publicSettings?.theme_settings as Partial<ConfigOptions>) || {}
    );
  }, [publicSettings?.theme_settings]);

  useEffect(() => {
    if (isPreviewing) {
      updatePreviewConfig(editingConfig);
    }
    const hasChanges =
      JSON.stringify(editingConfig) !==
      JSON.stringify(publicSettings?.theme_settings || {});
    setHasUnsavedChanges(hasChanges);
  }, [
    editingConfig,
    isPreviewing,
    publicSettings?.theme_settings,
    updatePreviewConfig,
  ]);

  useEffect(() => {
    return () => {
      if (toastId.current) {
        toast.dismiss(toastId.current);
      }
    };
  }, []);

  const handleConfigChange = (key: keyof ConfigOptions, value: any) => {
    setEditingConfig((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = useCallback(async () => {
    try {
      const result = await apiService.saveThemeSettings(
        publicSettings?.theme || bundledThemeMeta.short,
        editingConfig
      );
      if (result.status === "error") {
        throw new Error(result.message);
      }
      toast.success(t("setting.saveSuccess"));
      if (toastId.current) {
        toast.dismiss(toastId.current);
        toastId.current = null;
      }
      await reloadConfig();
      onClose();
    } catch (error) {
      console.error(t("setting.saveThemeError"), error);
      toast.error(t("setting.saveError"));
    }
  }, [editingConfig, onClose, publicSettings, reloadConfig, t]);

  const handleReset = () => {
    toast(t("setting.resetConfirm"), {
      action: {
        label: t("setting.resetConfirmAction"),
        onClick: () => {
          setEditingConfig(DEFAULT_CONFIG);
          if (toastId.current) {
            toast.dismiss(toastId.current);
            toastId.current = null;
          }
        },
      },
    });
  };

  useEffect(() => {
    if (hasUnsavedChanges && !toastId.current) {
      toastId.current = toast(t("setting.unsavedChanges"), {
        duration: Infinity,
        cancel: {
          label: t("setting.cancel"),
          onClick: async () => {
            await reloadConfig();
            toast.success(t("setting.unsavedChangesDesc"));
          },
        },
      });
    } else if (!hasUnsavedChanges && toastId.current) {
      toast.dismiss(toastId.current);
      toastId.current = null;
    }
  }, [hasUnsavedChanges, reloadConfig, t]);

  const handlePreviewToggle = () => {
    if (isPreviewing) {
      updatePreviewConfig({});
      setIsPreviewing(false);
    } else {
      updatePreviewConfig(editingConfig);
      setIsPreviewing(true);
    }
  };

  const handleExport = () => {
    const dataStr =
      "data:text/json;charset=utf-8," +
      encodeURIComponent(
        JSON.stringify(
          { ...(publicSettings?.theme_settings || {}), ...editingConfig },
          null,
          2
        )
      );
    const downloadAnchorNode = document.createElement("a");
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "purcarte-rice-config.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const importedConfig = JSON.parse(e.target?.result as string);
          const sanitizedConfig: Partial<ConfigOptions> = {};
          for (const key in DEFAULT_CONFIG) {
            if (Object.prototype.hasOwnProperty.call(importedConfig, key)) {
              (sanitizedConfig as any)[key] = (importedConfig as any)[key];
            }
          }
          setEditingConfig(sanitizedConfig);
          toast.success(t("setting.importSuccess"), {
            action: {
              label: t("setting.save"),
              onClick: () => setTimeout(() => void handleSave(), 300),
            },
          });
        } catch (error) {
          console.error(t("setting.importConfigError"), error);
          toast.error(t("setting.importError"));
        }
      };
      reader.readAsText(file);
    }
  };

  const panelClasses = isMobile
    ? "glass tg-drawer-bottom fixed bottom-0 left-0 w-full h-3/4 rounded-b-none! z-50 overflow-hidden flex flex-col"
    : "glass tg-drawer-right h-screen w-(--setting-width) rounded-none! overflow-hidden flex flex-col flex-shrink-0 z-40";

  const toasterPortal =
    typeof document !== "undefined"
      ? createPortal(<Toaster />, document.body)
      : null;

  if (!isOpen) return toasterPortal;

  const sectionStart = settingsConfig.findIndex(
    (item) => item.name === currentPage
  );
  const nextTitleIndex = settingsConfig.findIndex(
    (item, index) => index > sectionStart && item.type === "title"
  );
  const sectionItems =
    sectionStart >= 0
      ? settingsConfig.slice(
          sectionStart + 1,
          nextTitleIndex === -1 ? settingsConfig.length : nextTitleIndex
        )
      : [];

  return (
    <>
      {toasterPortal}
      <div
        className={panelClasses}
        style={{ "--g-tone": "var(--glass-overlay-tone)" } as React.CSSProperties}
      >
      <div className="flex-1 overflow-y-auto p-4">
      <div className="flex justify-between items-center mb-3.5">
        <div>
          <h2 className="text-base font-semibold tracking-tight">
            {t("setting.title")}
          </h2>
          <p className="text-[11px] opacity-60">Purcarte-Rice</p>
        </div>
        <button
          type="button"
          className="tg-btn"
          data-size="small"
          data-icon=""
          aria-label={t("setting.close")}
          title={t("setting.close")}
          onClick={() => {
            if (isPreviewing) {
              updatePreviewConfig({});
            }
            onClose();
          }}
        >
          <X size={14} aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5 mb-4">
        <label
          htmlFor="import-config"
          className="tg-btn cursor-pointer"
          data-size="small"
        >
          {t("setting.import")}
          <input
            id="import-config"
            type="file"
            accept=".json"
            className="hidden"
            onChange={handleImport}
          />
        </label>
        <button
          type="button"
          className="tg-btn"
          data-size="small"
          onClick={handleExport}
        >
          {t("setting.export")}
        </button>
        <button
          type="button"
          className="tg-btn"
          data-size="small"
          aria-pressed={isPreviewing}
          onClick={handlePreviewToggle}
        >
          {isPreviewing
            ? t("setting.togglePreview.on")
            : t("setting.togglePreview.off")}
        </button>
        <button
          type="button"
          className="tg-btn"
          data-size="small"
          onClick={handleReset}
        >
          {t("setting.reset")}
        </button>
        <button
          type="button"
          className="tg-btn ml-auto"
          data-size="small"
          data-variant="prominent"
          onClick={() => void handleSave()}
        >
          {t("setting.save")}
        </button>
      </div>

      <div className="tg-divider pt-3 flex items-center mb-3.5">
        <span
          onClick={() => {
            if (currentPage === "main" && customTextsPage === "main") return;
            if (customTextsPage !== "main") {
              setCustomTextsPage("main");
            } else {
              setCurrentPage("main");
            }
          }}
          className={`mr-2 cursor-pointer opacity-75 hover:opacity-100 ${
            currentPage === "main" && customTextsPage === "main"
              ? "invisible"
              : ""
          }`}
        >
          <ArrowLeft className="h-4 w-4" />
        </span>
        <div className="text-xs opacity-75 flex items-center flex-wrap">
          <span
            className={
              currentPage !== "main"
                ? "cursor-pointer hover:underline"
                : "cursor-default"
            }
            onClick={() => {
              if (currentPage !== "main") {
                setCurrentPage("main");
                setCustomTextsPage("main");
              }
            }}
          >
            {t("setting.home")}
          </span>
          {currentPage !== "main" && (
            <>
              <span className="mx-1.5 opacity-50">/</span>
              <span
                className={
                  currentPage === t("setting.customUI") &&
                  customTextsPage !== "main"
                    ? "cursor-pointer hover:underline"
                    : "cursor-default font-medium"
                }
                onClick={() => {
                  if (currentPage === t("setting.customUI")) {
                    setCustomTextsPage("main");
                  }
                }}
              >
                {currentPage}
              </span>
            </>
          )}
          {currentPage === t("setting.customUI") &&
            customTextsPage !== "main" && (
              <>
                <span className="mx-1.5 opacity-50">/</span>
                <span className="cursor-default font-medium">
                  {(
                    defaultTexts[
                      customTextsPage as keyof typeof defaultTexts
                    ] as any
                  )?._ || customTextsPage}
                </span>
              </>
            )}
        </div>
      </div>

      <div
        key={`${currentPage}:${customTextsPage}`}
        className="tg-panel-swap space-y-2.5"
      >
        {currentPage === "main" ? (
          settingsConfig
            .filter((item) => item.type === "title")
            .map((item) => (
              <button
                key={item.name}
                type="button"
                onClick={() => setCurrentPage(item.name)}
                className="tg-btn group w-full justify-between px-4 py-2.5 text-sm"
              >
                <span>{item.name}</span>
                <ChevronRight
                  size={14}
                  className="tg-chevron-nudge opacity-60"
                  aria-hidden="true"
                />
              </button>
            ))
        ) : (
          <>
            {sectionItems.map((item) =>
              item.key === "customTexts" ? (
                <CustomTextsEditor
                  key={item.key}
                  value={editingConfig.customTexts || ""}
                  onChange={(value) => handleConfigChange("customTexts", value)}
                  page={customTextsPage}
                  onPageChange={setCustomTextsPage}
                />
              ) : (
                <SettingItem
                  key={item.key || item.name}
                  item={item}
                  editingConfig={editingConfig}
                  onConfigChange={handleConfigChange}
                />
              )
            )}
          </>
        )}
      </div>
      </div>
      </div>
    </>
  );
};

export default SettingsPanel;
