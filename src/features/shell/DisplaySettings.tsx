import { EyeOff, Images, RefreshCw, SlidersHorizontal } from "lucide-react";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import type { CSSProperties } from "react";
import { useState } from "react";
import { useAppConfig, useLocale } from "@/config/hooks";
import type { AppearanceType } from "@/config/default";
import { Glass } from "@/glass/Glass";
import {
  bestTier,
  setGlassPreferences,
  useGlassAppearance,
  type Tier,
  type TierChoice,
} from "@/glass/tier";
import { useIsMobile } from "@/hooks/useMobile";
import { useTheme } from "@/hooks/useTheme";
import {
  refreshBackground,
  setUiHidden,
  useBackgroundControl,
} from "../background/control";
import { canRefreshBackground } from "../background/sources";
import { resolveSeason, SEASON_META } from "../particles/season";

const tierName: Record<Tier, string> = {
  full: "完整",
  standard: "标准",
  simple: "简化",
};
const tierOrder: Tier[] = ["simple", "standard", "full"];

interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  disabled?: boolean;
}

function Segmented<T extends string>({
  value,
  options,
  label,
  onChange,
}: {
  value: T;
  options: SegmentedOption<T>[];
  label: string;
  onChange: (value: T) => void;
}) {
  const index = Math.max(
    0,
    options.findIndex((option) => option.value === value)
  );
  return (
    <div
      className="tg-segmented"
      role="radiogroup"
      aria-label={label}
      style={{ "--count": options.length, "--index": index } as CSSProperties}
    >
      <span className="tg-segmented-thumb" aria-hidden="true" />
      {options.map((option) => {
        const checked = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            className="tg-segmented-item"
            aria-checked={checked}
            data-state={checked ? "on" : "off"}
            disabled={option.disabled}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/** Local display preferences popover ported from Tanzhen's Settings panel. */
export function DisplaySettings() {
  const [open, setOpen] = useState(false);
  const config = useAppConfig();
  const { t } = useLocale();
  const isMobile = useIsMobile();
  const { appearance, rawAppearance, setAppearance } = useTheme();
  const { preferences, capability, tier, motion, particles } =
    useGlassAppearance();
  const { loading: bgLoading } = useBackgroundControl();
  const activeSeasonMeta = SEASON_META[resolveSeason(config.particleSeason)];

  const canRefreshBg =
    !config.enableVideoBackground &&
    canRefreshBackground({
      mode: config.backgroundMode,
      apiUrl: config.backgroundApiUrl,
      apiUrlMobile: config.backgroundApiUrlMobile,
      appearance,
      isMobile,
    });

  const best = tierOrder.indexOf(bestTier(capability));
  const tierOptions: SegmentedOption<TierChoice>[] = [
    { value: "auto", label: "自动" },
    ...[...tierOrder]
      .reverse()
      .map((value) => ({
        value,
        label: tierName[value],
        disabled: tierOrder.indexOf(value) > best,
      })),
  ];

  const schemeOptions: SegmentedOption<AppearanceType>[] = [
    { value: "system", label: t("header.systemMode") },
    { value: "light", label: "明亮" },
    { value: "dark", label: "黑暗" },
  ];

  return (
    <DropdownMenuPrimitive.Root modal={false} open={open} onOpenChange={setOpen}>
      <DropdownMenuPrimitive.Trigger asChild>
        <button
          type="button"
          className="tg-btn"
          data-icon=""
          aria-label={t("header.displaySettings")}
          title={t("header.displaySettings")}
        >
          <SlidersHorizontal size={16} aria-hidden="true" />
        </button>
      </DropdownMenuPrimitive.Trigger>
      <DropdownMenuPrimitive.Portal>
        <DropdownMenuPrimitive.Content
          align="end"
          sideOffset={12}
          collisionPadding={12}
          asChild
        >
          <Glass
            size="large"
            refract
            className="tg-popover z-50 flex flex-col gap-4 outline-none"
          >
            <div>
              <div className="tg-label">外观</div>
              <Segmented
                label="外观"
                value={rawAppearance}
                options={schemeOptions}
                onChange={(next) => setAppearance(next)}
              />
            </div>
            {config.enableLiquidGlass && (
              <div>
                <div className="tg-label">玻璃效果</div>
                <Segmented
                  label="玻璃效果"
                  value={preferences.tier}
                  options={tierOptions}
                  onChange={(next) => setGlassPreferences({ tier: next })}
                />
                <p className="mt-2 text-xs leading-5 opacity-75">
                  当前生效：{tierName[tier]}。
                  {capability.refraction
                    ? "简化档去掉模糊，适合性能较弱的设备。"
                    : "此浏览器不绘制边缘折射。"}
                </p>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-sm">动效</span>
              <SwitchPrimitive.Root
                className="tg-switch"
                checked={motion}
                aria-label="动效"
                onCheckedChange={(checked) =>
                  setGlassPreferences({ motion: checked ? "auto" : "off" })
                }
              >
                <SwitchPrimitive.Thumb className="tg-switch-thumb" />
              </SwitchPrimitive.Root>
            </div>
            {config.enableParticles && (
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-sm">季节粒子</span>
                  <span className="tg-tag h-5 px-2 text-[11px]">
                    {activeSeasonMeta.shortLabel}
                  </span>
                </div>
                <SwitchPrimitive.Root
                  className="tg-switch"
                  checked={particles}
                  disabled={!motion}
                  aria-label="季节粒子"
                  onCheckedChange={(checked) =>
                    setGlassPreferences({ particles: checked ? "auto" : "off" })
                  }
                >
                  <SwitchPrimitive.Thumb className="tg-switch-thumb" />
                </SwitchPrimitive.Root>
              </div>
            )}
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm">背景</span>
              <div className="flex items-center gap-1.5">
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
                        size={13}
                        className="tg-spinning"
                        aria-hidden="true"
                      />
                    ) : (
                      <Images size={13} aria-hidden="true" />
                    )}
                    换一张
                  </button>
                )}
                <button
                  type="button"
                  className="tg-btn"
                  data-size="small"
                  onClick={() => {
                    setOpen(false);
                    setUiHidden(true);
                  }}
                >
                  <EyeOff size={13} aria-hidden="true" />
                  看背景
                </button>
              </div>
            </div>
            <p className="text-xs opacity-65">这些显示偏好仅保存在本机。</p>
          </Glass>
        </DropdownMenuPrimitive.Content>
      </DropdownMenuPrimitive.Portal>
    </DropdownMenuPrimitive.Root>
  );
}
