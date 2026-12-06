export type Season = "spring" | "summer" | "autumn" | "winter";
export type ParticleSeasonMode = "auto" | Season;
export type ParticleDensity = "low" | "medium" | "high";

export interface SeasonMeta {
  label: string;
  shortLabel: string;
  effectName: string;
}

export const SEASON_META: Record<Season, SeasonMeta> = {
  spring: {
    label: "春季 · 樱花花瓣",
    shortLabel: "春季樱花",
    effectName: "樱花花瓣",
  },
  summer: {
    label: "夏季 · 流萤光斑",
    shortLabel: "夏季流萤",
    effectName: "流萤光斑",
  },
  autumn: {
    label: "秋季 · 秋枫落叶",
    shortLabel: "秋季落叶",
    effectName: "秋枫落叶",
  },
  winter: {
    label: "冬季 · 飘雪与雪花",
    shortLabel: "冬季飘雪",
    effectName: "飘雪与雪花",
  },
};

const VALID_SEASONS: readonly Season[] = [
  "spring",
  "summer",
  "autumn",
  "winter",
];

/**
 * Determines the meteorological season from a local Date (Northern Hemisphere):
 *   Mar–May -> spring, Jun–Aug -> summer, Sep–Nov -> autumn, Dec–Feb -> winter.
 */
export function detectSeason(date: Date = new Date()): Season {
  const month = date.getMonth() + 1; // 1–12
  if (month >= 3 && month <= 5) return "spring";
  if (month >= 6 && month <= 8) return "summer";
  if (month >= 9 && month <= 11) return "autumn";
  return "winter";
}

export function resolveSeason(
  mode: ParticleSeasonMode | string | undefined,
  date: Date = new Date()
): Season {
  if (mode && (VALID_SEASONS as readonly string[]).includes(mode)) {
    return mode as Season;
  }
  return detectSeason(date);
}

const BASE_COUNTS: Record<Season, number> = {
  winter: 60,
  spring: 38,
  summer: 34,
  autumn: 30,
};

const DENSITY_FACTOR: Record<ParticleDensity, number> = {
  low: 0.55,
  medium: 1,
  high: 1.55,
};

/**
 * Computes a balanced particle count scaled to viewport area and density preset.
 */
export function computeParticleCount(
  season: Season,
  density: ParticleDensity | string | undefined,
  viewportWidth: number,
  viewportHeight: number
): number {
  const area = Math.max(1, viewportWidth * viewportHeight);
  const referenceArea = 1440 * 900;
  const areaScale = Math.min(1.25, Math.max(0.42, Math.sqrt(area / referenceArea)));
  const factor =
    density === "low" || density === "medium" || density === "high"
      ? DENSITY_FACTOR[density]
      : DENSITY_FACTOR.medium;
  return Math.max(10, Math.round(BASE_COUNTS[season] * areaScale * factor));
}
