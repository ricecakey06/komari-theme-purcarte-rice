import { useState, useEffect } from "react";
import { Images, RefreshCw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ConfigOptions } from "@/config/default";
import {
  HITOKOTO_CATEGORIES,
  parseHitokotoCategories,
} from "@/features/hitokoto/helpers";
import {
  refreshBackground,
  useBackgroundControl,
} from "@/features/background/control";
import { POPULAR_GOOGLE_FONTS } from "@/features/fonts/catalog";
import { useFontLoadStatus } from "@/features/fonts/status";

interface SettingItemProps {
  item: any;
  editingConfig: Partial<ConfigOptions>;
  onConfigChange: (key: keyof ConfigOptions, value: any) => void;
}

const OPTION_LABELS: Record<string, Record<string, string>> = {
  backgroundMode: {
    gradient: "内置渐变",
    image: "静态图片",
    api: "随机图片 API",
  },
  particleSeason: {
    auto: "自动（按当前季节）",
    spring: "春季 · 樱花花瓣",
    summer: "夏季 · 流萤光斑",
    autumn: "秋季 · 秋枫落叶",
    winter: "冬季 · 飘雪与雪花",
  },
  particleDensity: {
    low: "轻盈 (low)",
    medium: "均衡 (medium)",
    high: "浓郁 (high)",
  },
  selectedStatsBarStyle: {
    bento: "分体指标卡 (bento)",
    bubble: "大气泡问候栏 (bubble)",
  },
  fontPreset: {
    "jakarta-noto": "现代几何 · Plus Jakarta Sans + 思源黑体（默认）",
    "lxgw-wenkai": "温润文楷 · 霞鹜文楷（LXGW WenKai）",
    rounded: "柔润圆体 · Quicksand + 禅圆体",
    "inter-noto": "极简科技 · Inter + 思源黑体",
    serif: "雅致书卷 · Newsreader + 思源宋体",
    system: "系统默认字体（零外链）",
    custom: "自定义字体（Google Fonts / 自定义 CSS）",
  },
  fontMirror: {
    auto: "智能回退（国内镜像优先 → Google 官方）",
    loli: "Loli 国内镜像 (fonts.loli.net)",
    geekzu: "极客族国内镜像 (fonts.geekzu.org)",
    fontim: "Font.im 镜像 (fonts.font.im)",
    google: "Google Fonts 官方 (fonts.googleapis.com)",
    custom: "自建反代域名",
  },
  backgroundApiRefresh: {
    visit: "每次打开",
    interval: "定时更换",
    daily: "每天一张",
  },
  hitokotoLine: {
    cn: "国内线路 (v1.hitokoto.cn)",
    international: "海外线路 (international)",
    custom: "自建实例",
  },
  selectedHeaderStyle: {
    levitation: "悬浮胶囊 (levitation)",
    fixed: "吸顶通栏 (fixed)",
  },
  selectedFooterStyle: {
    followContent: "跟随内容 (followContent)",
    fixed: "固定底部 (fixed)",
    levitation: "悬浮底部 (levitation)",
    hidden: "隐藏 (hidden)",
  },
  selectedDefaultAppearance: {
    system: "跟随系统",
    light: "明亮模式",
    dark: "黑暗模式",
  },
  selectedDefaultView: {
    grid: "网格视图",
    compact: "紧凑视图",
    table: "表格视图",
  },
  selectMobileDefaultView: {
    grid: "网格视图",
    compact: "紧凑视图",
    table: "表格视图",
  },
  selectTrafficProgressStyle: {
    circular: "环形 (circular)",
    linear: "线形 (linear)",
  },
};

const SLIDER_SPECS: Record<
  string,
  { min: number; max: number; step: number; unit: string }
> = {
  backgroundDim: { min: 0, max: 60, step: 1, unit: "%" },
  backgroundBlur: { min: 0, max: 64, step: 1, unit: "px" },
  blurValue: { min: 0, max: 40, step: 1, unit: "px" },
  mainWidth: { min: 60, max: 100, step: 1, unit: "vw" },
};

const SettingItem = ({
  item,
  editingConfig,
  onConfigChange,
}: SettingItemProps) => {
  const defaultValue = item.default;
  const currentValue =
    editingConfig[item.key as keyof ConfigOptions] ?? defaultValue;
  const isModified = currentValue !== defaultValue;
  const [localValue, setLocalValue] = useState(currentValue);
  const { loading: bgLoading } = useBackgroundControl();
  const fontStatus = useFontLoadStatus();

  useEffect(() => {
    setLocalValue(currentValue);
  }, [currentValue]);

  const handleBlur = () => {
    if (item.type === "number") {
      onConfigChange(item.key, Number(localValue));
    } else {
      onConfigChange(item.key, localValue);
    }
  };

  if (item.type === "title") {
    return <h3 className="text-base font-semibold mt-4 mb-2">{item.name}</h3>;
  }

  // Interactive 12-category chip picker for Hitokoto categories
  if (item.key === "hitokotoCategories") {
    const selected = parseHitokotoCategories(String(localValue ?? ""));
    const toggle = (id: string) => {
      const next = selected.includes(id)
        ? selected.filter((itemId) => itemId !== id)
        : [...selected, id].sort();
      const serialized = next.join(",");
      setLocalValue(serialized);
      onConfigChange("hitokotoCategories", serialized);
    };
    return (
      <div className="tg-well p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium">
            {item.name}
            {isModified && <span className="text-amber-400 ml-1.5">*</span>}
          </span>
          {selected.length > 0 && (
            <button
              type="button"
              className="tg-btn"
              data-size="small"
              onClick={() => {
                setLocalValue("");
                onConfigChange("hitokotoCategories", "");
              }}
            >
              清空
            </button>
          )}
        </div>
        {item.help && (
          <p className="text-xs opacity-65 mt-1 leading-5">{item.help}</p>
        )}
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {HITOKOTO_CATEGORIES.map(([id, label]) => (
            <button
              key={id}
              type="button"
              className="tg-btn"
              data-size="small"
              aria-pressed={selected.includes(id)}
              onClick={() => toggle(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Live range slider for dim / blur / mainWidth
  const sliderSpec = SLIDER_SPECS[item.key];
  if (item.type === "number" && sliderSpec) {
    const numeric = Math.min(
      sliderSpec.max,
      Math.max(sliderSpec.min, Number(localValue ?? defaultValue) || 0)
    );
    return (
      <div className="tg-well p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium">
            {item.name}
            {isModified && <span className="text-amber-400 ml-1.5">*</span>}
          </span>
          <span className="num text-xs font-semibold opacity-85">
            {numeric}
            {sliderSpec.unit}
          </span>
        </div>
        {item.help && (
          <p className="text-xs opacity-65 mt-1 leading-5">{item.help}</p>
        )}
        <div className="mt-2.5 flex items-center gap-3">
          <input
            type="range"
            min={sliderSpec.min}
            max={sliderSpec.max}
            step={sliderSpec.step}
            value={numeric}
            aria-label={item.name}
            className="w-full cursor-pointer accent-current"
            onChange={(e) => {
              const next = Number(e.target.value);
              setLocalValue(next);
              onConfigChange(item.key, next);
            }}
          />
        </div>
      </div>
    );
  }

  const renderInput = () => {
    switch (item.type) {
      case "number":
        return (
          <Input
            type="number"
            value={localValue as number}
            onChange={(e) => setLocalValue(e.target.value)}
            onBlur={handleBlur}
          />
        );
      case "string":
        return (
          <div className="space-y-2">
            <Input
              type="text"
              value={(localValue as string) ?? ""}
              onChange={(e) => setLocalValue(e.target.value)}
              onBlur={handleBlur}
            />
            {item.key === "backgroundApiUrl" && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="tg-btn"
                  data-size="small"
                  disabled={bgLoading || !String(localValue ?? "").trim()}
                  onClick={() => {
                    onConfigChange("backgroundApiUrl", String(localValue ?? ""));
                    onConfigChange("backgroundMode", "api");
                    refreshBackground();
                  }}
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
                  预览并换一张
                </button>
              </div>
            )}
            {item.key === "customGoogleFont" && (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {POPULAR_GOOGLE_FONTS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    className="tg-btn"
                    data-size="small"
                    aria-pressed={String(localValue ?? "").trim() === preset.value}
                    onClick={() => {
                      setLocalValue(preset.value);
                      onConfigChange("customGoogleFont", preset.value);
                      onConfigChange("fontPreset", "custom");
                    }}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            )}
            {item.key === "customFontCssUrl" && (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {[
                  {
                    label: "霞鹜文楷 (ZeoSeven)",
                    url: "https://fontsapi.zeoseven.com/292/main/result.css",
                    family: "LXGW WenKai",
                  },
                  {
                    label: "Maple Mono CN (ZeoSeven)",
                    url: "https://fontsapi.zeoseven.com/442/main/result.css",
                    family: "Maple Mono NF CN",
                  },
                  {
                    label: "思源黑体 (ZeoSeven)",
                    url: "https://fontsapi.zeoseven.com/69/main/result.css",
                    family: "Noto Sans CJK",
                  },
                ].map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    className="tg-btn"
                    data-size="small"
                    aria-pressed={String(localValue ?? "").trim() === sample.url}
                    onClick={() => {
                      setLocalValue(sample.url);
                      onConfigChange("customFontCssUrl", sample.url);
                      onConfigChange("customFontFamily", sample.family);
                      onConfigChange("fontPreset", "custom");
                    }}
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      case "switch":
        return (
          <Switch
            checked={Boolean(localValue)}
            onCheckedChange={(checked) => {
              setLocalValue(checked);
              onConfigChange(item.key, checked);
            }}
          />
        );
      case "select": {
        const labels = OPTION_LABELS[item.key] ?? {};
        return (
          <div className="space-y-2.5">
            <Select
              value={String(localValue)}
              onValueChange={(value) => {
                setLocalValue(value);
                onConfigChange(item.key, value);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {item.options.split(",").map((option: string) => (
                  <SelectItem key={option} value={option}>
                    {labels[option] ?? option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {item.key === "fontPreset" && (
              <div className="tg-well p-3 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[11px] opacity-70">
                  <span>字体实时预览</span>
                  <span className="truncate">
                    {fontStatus.phase === "loading"
                      ? "正在加载字体..."
                      : fontStatus.phase === "fallback"
                      ? "外链不可达，已回退系统字体"
                      : fontStatus.activeSources.length > 0
                      ? `已加载 · ${fontStatus.activeSources.join(", ")}`
                      : "就绪"}
                  </span>
                </div>
                <div className="text-base font-bold tracking-tight leading-snug">
                  你好！ Hello! こんにちは！
                </div>
                <div className="num text-xs opacity-80">
                  Purcarte-Rice · 24.61 MB/s · 14:57:27 · 凡是过去，皆为序章。
                </div>
              </div>
            )}
          </div>
        );
      }
      default:
        return null;
    }
  };

  if (item.type === "switch") {
    return (
      <div className="tg-well p-3.5 flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <span className="text-sm font-medium">
            {item.name}
            {isModified && <span className="text-amber-400 ml-1.5">*</span>}
          </span>
          {item.help && (
            <p className="text-xs opacity-65 mt-1 leading-5">{item.help}</p>
          )}
        </div>
        <div className="shrink-0">{renderInput()}</div>
      </div>
    );
  }

  return (
    <div className="tg-well p-3.5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">
          {item.name}
          {isModified && <span className="text-amber-400 ml-1.5">*</span>}
        </span>
      </div>
      {item.help && (
        <p className="text-xs opacity-65 mt-1 leading-5">{item.help}</p>
      )}
      <div className="mt-2.5">{renderInput()}</div>
    </div>
  );
};

export default SettingItem;
