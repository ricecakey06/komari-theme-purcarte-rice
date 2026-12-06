export type FontPreset =
  | "jakarta-noto"
  | "lxgw-wenkai"
  | "rounded"
  | "inter-noto"
  | "serif"
  | "system"
  | "custom";

export type FontMirror =
  | "auto"
  | "loli"
  | "geekzu"
  | "fontim"
  | "google"
  | "custom";

export interface FontConfigInput {
  preset: FontPreset | string;
  mirror: FontMirror | string;
  customMirrorOrigin?: string;
  customGoogleFont?: string;
  customFontCssUrl?: string;
  customFontFamily?: string;
}

export interface FontPresetMeta {
  id: FontPreset;
  label: string;
  description: string;
  googleFamilies: readonly string[];
  directCssUrls?: readonly string[];
  fallbackCssUrls?: readonly string[];
  fontFamily: string;
  isSerif?: boolean;
}

export const SYSTEM_SANS_FALLBACK =
  '"PingFang SC", "Hiragino Sans GB", "Hiragino Sans", "Microsoft YaHei UI", "Microsoft YaHei", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

export const SYSTEM_SERIF_FALLBACK =
  '"Songti SC", "Noto Serif CJK SC", "Source Han Serif SC", "STSong", Georgia, serif';

export const GOOGLE_FONT_MIRRORS: Record<
  Exclude<FontMirror, "auto" | "custom">,
  { origin: string; label: string }
> = {
  loli: { origin: "https://fonts.loli.net", label: "Loli 国内镜像 (fonts.loli.net)" },
  geekzu: { origin: "https://fonts.geekzu.org", label: "极客族国内镜像 (fonts.geekzu.org)" },
  fontim: { origin: "https://fonts.font.im", label: "Font.im 镜像 (fonts.font.im)" },
  google: { origin: "https://fonts.googleapis.com", label: "Google Fonts 官方" },
};

const AUTO_MIRROR_ORDER: readonly Exclude<FontMirror, "auto" | "custom">[] = [
  "loli",
  "fontim",
  "geekzu",
  "google",
];

/** Curated font presets with China-friendly delivery and clean Latin+CJK pairings. */
export const FONT_PRESETS: Record<FontPreset, FontPresetMeta> = {
  "jakarta-noto": {
    id: "jakarta-noto",
    label: "现代几何 · Plus Jakarta Sans + 思源黑体（默认）",
    description: "几何现代数字英文搭配思源黑体，清晰利落，适配高密度仪表与液态玻璃",
    googleFamilies: [
      "Plus Jakarta Sans:wght@400;500;600;700",
      "Noto Sans SC:wght@400;500;700",
    ],
    fallbackCssUrls: ["https://fontsapi.zeoseven.com/69/main/result.css"],
    fontFamily: `"Plus Jakarta Sans", "Noto Sans SC", "Noto Sans CJK", ${SYSTEM_SANS_FALLBACK}`,
  },
  "lxgw-wenkai": {
    id: "lxgw-wenkai",
    label: "温润文楷 · 霞鹜文楷（LXGW WenKai）",
    description: "温润清雅的开源手写楷体，搭配思源黑体无缝补全生僻简字，与一言和雪樱氛围绝配",
    googleFamilies: [
      "LXGW WenKai TC:wght@400;700",
      "Noto Sans SC:wght@400;500;700",
    ],
    fallbackCssUrls: ["https://fontsapi.zeoseven.com/292/main/result.css"],
    fontFamily: `"LXGW WenKai TC", "LXGW WenKai", "Noto Sans SC", ${SYSTEM_SANS_FALLBACK}`,
  },
  rounded: {
    id: "rounded",
    label: "柔润圆体 · Quicksand + 禅圆体",
    description: "圆润温和的几何字形，与液态玻璃胶囊气泡风格高度呼应",
    googleFamilies: [
      "Quicksand:wght@500;600;700",
      "Zen Maru Gothic:wght@400;500;700",
      "Noto Sans SC:wght@400;500;700",
    ],
    fontFamily: `"Quicksand", "Zen Maru Gothic", "Noto Sans SC", ${SYSTEM_SANS_FALLBACK}`,
  },
  "inter-noto": {
    id: "inter-noto",
    label: "极简科技 · Inter + 思源黑体",
    description: "经典精密 UI 字体，极佳的小字号数字可读性",
    googleFamilies: [
      "Inter:wght@400;500;600;700",
      "Noto Sans SC:wght@400;500;700",
    ],
    fallbackCssUrls: ["https://fontsapi.zeoseven.com/69/main/result.css"],
    fontFamily: `"Inter", "Noto Sans SC", "Noto Sans CJK", ${SYSTEM_SANS_FALLBACK}`,
  },
  serif: {
    id: "serif",
    label: "雅致书卷 · Newsreader + 思源宋体",
    description: "优雅的衬线排版，适合文艺风格壁纸与一言展示",
    googleFamilies: [
      "Newsreader:wght@400;500;600;700",
      "Noto Serif SC:wght@400;500;700",
    ],
    fontFamily: `"Newsreader", "Noto Serif SC", ${SYSTEM_SERIF_FALLBACK}`,
    isSerif: true,
  },
  system: {
    id: "system",
    label: "系统默认字体（零外链）",
    description: "直接使用系统内置字库（苹方 / 冬青黑体 / 微软雅黑），零网络开销",
    googleFamilies: [],
    fontFamily: SYSTEM_SANS_FALLBACK,
  },
  custom: {
    id: "custom",
    label: "自定义字体（Google Fonts / 自定义 CSS）",
    description: "支持任意 Google Fonts 字体名、粘贴链接，或国内第三方/自托管字体 CSS",
    googleFamilies: [],
    fontFamily: SYSTEM_SANS_FALLBACK,
  },
};

/** Popular Google Fonts quick-pick examples for the custom Google Font field. */
export const POPULAR_GOOGLE_FONTS: readonly { label: string; value: string }[] = [
  { label: "Outfit + 思源黑体", value: "Outfit:wght@400;500;600;700, Noto Sans SC:wght@400;500;700" },
  { label: "Space Grotesk + 思源黑体", value: "Space Grotesk:wght@400;500;600;700, Noto Sans SC:wght@400;500;700" },
  { label: "Lexend + 思源黑体", value: "Lexend:wght@400;500;600;700, Noto Sans SC:wght@400;500;700" },
  { label: "马善政毛笔楷书", value: "Ma Shan Zheng" },
  { label: "站酷小薇体", value: "ZCOOL XiaoWei" },
  { label: "JetBrains Mono", value: "JetBrains Mono:wght@400;500;600;700" },
];

/** Validates an http(s) origin for custom Google Fonts reverse proxies. */
export function normalizeOrigin(raw: string | undefined): string | null {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    return parsed.origin;
  } catch {
    return null;
  }
}

/** Validates an external or same-origin stylesheet URL (blocks javascript:/data:). */
export function sanitizeStylesheetUrl(raw: string | undefined): string | null {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    return parsed.href;
  } catch {
    return null;
  }
}

/** Strips unsafe CSS syntax characters and safely quotes a font family name. */
export function sanitizeFontFamilyToken(raw: string): string | null {
  const cleaned = raw
    .replace(/['"{};<>\\\r\n]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return null;
  const genericKeywords = new Set([
    "sans-serif",
    "serif",
    "monospace",
    "cursive",
    "fantasy",
    "system-ui",
    "ui-sans-serif",
    "ui-serif",
    "ui-monospace",
  ]);
  if (genericKeywords.has(cleaned.toLowerCase())) {
    return cleaned.toLowerCase();
  }
  return `"${cleaned}"`;
}

export function formatFontFamilyList(
  names: readonly string[],
  fallback: string = SYSTEM_SANS_FALLBACK
): string {
  const tokens: string[] = [];
  const seen = new Set<string>();
  for (const name of names) {
    const token = sanitizeFontFamilyToken(name);
    if (token && !seen.has(token.toLowerCase())) {
      seen.add(token.toLowerCase());
      tokens.push(token);
    }
  }
  return tokens.length > 0 ? `${tokens.join(", ")}, ${fallback}` : fallback;
}

export interface ParsedGoogleFontInput {
  /** Primary CSS2 query paths (e.g. "/css2?family=...&display=swap"). */
  queryPaths: string[];
  /** Extracted display family names in priority order. */
  familyNames: string[];
}

function encodeFamilyParam(spec: string, includeDefaultWeights: boolean): string {
  const [rawName, rawAxis] = spec.split(":");
  const name = rawName.trim().replace(/\s+/g, "+");
  if (rawAxis && rawAxis.trim()) {
    return `family=${name}:${rawAxis.trim()}`;
  }
  return includeDefaultWeights
    ? `family=${name}:wght@400;500;600;700`
    : `family=${name}`;
}

/**
 * Parses either:
 *   1. A pasted Google Fonts stylesheet URL (e.g. https://fonts.googleapis.com/css2?family=Outfit:wght@400;700&display=swap), OR
 *   2. Comma-separated Google Font family names / specs (e.g. "Outfit, Noto Sans SC" or "Ma Shan Zheng").
 *
 * When a user supplies bare font names without explicit weights, returns two query paths:
 * first with standard weights (400;500;600;700), then a weightless fallback so single-weight
 * display fonts (e.g. Ma Shan Zheng, ZCOOL XiaoWei) never fail with HTTP 400.
 */
export function parseGoogleFontInput(raw: string | undefined): ParsedGoogleFontInput {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) return { queryPaths: [], familyNames: [] };

  // Case 1: Full Google Fonts (or mirror) URL pasted directly
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const url = new URL(trimmed);
      if (url.pathname.includes("/css")) {
        const params = new URLSearchParams(url.search);
        const familyParams = params.getAll("family");
        if (familyParams.length > 0) {
          const names: string[] = [];
          for (const entry of familyParams) {
            // Support both CSS2 ("Outfit:wght@400;700") and legacy CSS1 ("Outfit|Inter:400,700")
            for (const segment of entry.split("|")) {
              const name = segment.split(":")[0].replace(/\+/g, " ").trim();
              if (name) names.push(name);
            }
          }
          if (!params.has("display")) {
            params.set("display", "swap");
          }
          // Rebuild clean path while keeping '+' readable
          const query = Array.from(params.entries())
            .map(([k, v]) => `${encodeURIComponent(k)}=${v.replace(/\s+/g, "+")}`)
            .join("&");
          return {
            queryPaths: [`${url.pathname}?${query}`],
            familyNames: names,
          };
        }
      }
    } catch {
      return { queryPaths: [], familyNames: [] };
    }
    return { queryPaths: [], familyNames: [] };
  }

  // Case 2: Comma-separated family names / specs
  const specs = trimmed
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  if (specs.length === 0) return { queryPaths: [], familyNames: [] };

  const familyNames = specs
    .map((spec) => spec.split(":")[0].trim())
    .filter(Boolean);
  const hasBareFamily = specs.some((spec) => !spec.includes(":"));

  const withWeights =
    "/css2?" +
    specs.map((spec) => encodeFamilyParam(spec, true)).join("&") +
    "&display=swap";

  if (!hasBareFamily) {
    return { queryPaths: [withWeights], familyNames };
  }

  const withoutWeights =
    "/css2?" +
    specs.map((spec) => encodeFamilyParam(spec, false)).join("&") +
    "&display=swap";

  return {
    queryPaths: [withWeights, withoutWeights],
    familyNames,
  };
}

/** Resolves ordered Google Fonts mirror origins honoring the selected mirror & cached winner. */
export function resolveMirrorOrigins(
  mirror: FontMirror | string | undefined,
  customMirrorOrigin?: string,
  preferredOrigin?: string | null
): string[] {
  const custom = normalizeOrigin(customMirrorOrigin);
  let origins: string[];

  if (mirror === "loli" || mirror === "geekzu" || mirror === "fontim" || mirror === "google") {
    origins = [
      GOOGLE_FONT_MIRRORS[mirror].origin,
      ...AUTO_MIRROR_ORDER.filter((key) => key !== mirror).map(
        (key) => GOOGLE_FONT_MIRRORS[key].origin
      ),
    ];
  } else if (mirror === "custom") {
    origins = [
      ...(custom ? [custom] : []),
      ...AUTO_MIRROR_ORDER.map((key) => GOOGLE_FONT_MIRRORS[key].origin),
    ];
  } else {
    origins = AUTO_MIRROR_ORDER.map((key) => GOOGLE_FONT_MIRRORS[key].origin);
    if (preferredOrigin && origins.includes(preferredOrigin)) {
      origins = [
        preferredOrigin,
        ...origins.filter((item) => item !== preferredOrigin),
      ];
    }
  }

  return Array.from(new Set(origins));
}

export interface ResolvedFontPlan {
  preset: FontPreset;
  /** CSS font-family declaration to apply globally. */
  fontFamily: string;
  /**
   * Independent stylesheet groups to load. Each group is a prioritized list of
   * fallback candidate URLs; the loader stops at the first candidate that succeeds.
   */
  stylesheetGroups: string[][];
}

function buildGoogleCandidates(
  queryPaths: readonly string[],
  origins: readonly string[]
): string[] {
  const urls: string[] = [];
  for (const origin of origins) {
    for (const path of queryPaths) {
      urls.push(`${origin}${path}`);
    }
  }
  return urls;
}

/** Builds the complete CSS font-family stack and resilient stylesheet fallback plan. */
export function resolveFontPlan(
  input: FontConfigInput,
  preferredMirrorOrigin?: string | null
): ResolvedFontPlan {
  const presetKey: FontPreset =
    input.preset && Object.prototype.hasOwnProperty.call(FONT_PRESETS, input.preset)
      ? (input.preset as FontPreset)
      : "jakarta-noto";

  const origins = resolveMirrorOrigins(
    input.mirror,
    input.customMirrorOrigin,
    preferredMirrorOrigin
  );

  if (presetKey === "system") {
    return {
      preset: "system",
      fontFamily: FONT_PRESETS.system.fontFamily,
      stylesheetGroups: [],
    };
  }

  if (presetKey === "custom") {
    const googleParsed = parseGoogleFontInput(input.customGoogleFont);
    const directCss = sanitizeStylesheetUrl(input.customFontCssUrl);
    const customNames = (input.customFontFamily ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const stylesheetGroups: string[][] = [];
    if (directCss) {
      stylesheetGroups.push([directCss]);
    }
    if (googleParsed.queryPaths.length > 0) {
      stylesheetGroups.push(
        buildGoogleCandidates(googleParsed.queryPaths, origins)
      );
    }

    const combinedNames = [...customNames, ...googleParsed.familyNames];
    return {
      preset: "custom",
      fontFamily: formatFontFamilyList(combinedNames, SYSTEM_SANS_FALLBACK),
      stylesheetGroups,
    };
  }

  const preset = FONT_PRESETS[presetKey];
  const googleQuery =
    preset.googleFamilies.length > 0
      ? `/css2?${preset.googleFamilies
          .map((spec) => encodeFamilyParam(spec, false))
          .join("&")}&display=swap`
      : null;

  const googleUrls = googleQuery
    ? buildGoogleCandidates([googleQuery], origins)
    : [];

  // Presets with a domestic direct CDN (e.g. LXGW WenKai via ZeoSeven) try direct CDN first,
  // then fall back to Google Fonts mirror candidates.
  const candidates: string[] = [
    ...(preset.directCssUrls ?? []),
    ...googleUrls,
    ...(preset.fallbackCssUrls ?? []),
  ];

  return {
    preset: presetKey,
    fontFamily: preset.fontFamily,
    stylesheetGroups: candidates.length > 0 ? [candidates] : [],
  };
}
