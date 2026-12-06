import type { HitokotoLine } from "@/config/default";

export const HITOKOTO_ENDPOINTS: Record<Exclude<HitokotoLine, "custom">, string> = {
  cn: "https://v1.hitokoto.cn/",
  international: "https://international.v1.hitokoto.cn/",
};

export const HITOKOTO_CATEGORIES: readonly [id: string, label: string][] = [
  ["a", "动画"],
  ["b", "漫画"],
  ["c", "游戏"],
  ["d", "文学"],
  ["e", "原创"],
  ["f", "来自网络"],
  ["g", "其他"],
  ["h", "影视"],
  ["i", "诗词"],
  ["j", "网易云"],
  ["k", "哲学"],
  ["l", "抖机灵"],
];

const VALID_CATEGORY_IDS = new Set(HITOKOTO_CATEGORIES.map(([id]) => id));

export interface HitokotoSentence {
  uuid: string;
  text: string;
  from: string | null;
  who: string | null;
}

export interface HitokotoRequestConfig {
  line: HitokotoLine;
  customEndpoint: string;
  categories: string;
  maxLength: number;
}

export function parseHitokotoCategories(raw: string | undefined): string[] {
  if (!raw) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const token of raw.split(/[\s,;|]+/)) {
    const id = token.trim().toLowerCase();
    if (VALID_CATEGORY_IDS.has(id) && !seen.has(id)) {
      seen.add(id);
      result.push(id);
    }
  }
  return result.sort();
}

export function resolveHitokotoEndpoint(
  line: HitokotoLine,
  customEndpoint: string
): string | null {
  if (line === "custom") {
    const trimmed = customEndpoint.trim();
    if (!trimmed) return null;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        return null;
      }
      return parsed.href;
    } catch {
      return null;
    }
  }
  return HITOKOTO_ENDPOINTS[line] ?? HITOKOTO_ENDPOINTS.cn;
}

export function buildHitokotoUrl(config: HitokotoRequestConfig): string | null {
  const endpoint = resolveHitokotoEndpoint(config.line, config.customEndpoint);
  if (!endpoint) return null;
  try {
    const url = new URL(endpoint);
    for (const category of parseHitokotoCategories(config.categories)) {
      url.searchParams.append("c", category);
    }
    url.searchParams.set("encode", "json");
    const maxLength = Math.min(100, Math.max(1, Math.round(Number(config.maxLength) || 30)));
    url.searchParams.set("max_length", String(maxLength));
    return url.href;
  } catch {
    return null;
  }
}

export function formatHitokotoSource(sentence: Pick<HitokotoSentence, "from" | "who">): string {
  return [sentence.who, sentence.from && `「${sentence.from}」`]
    .filter(Boolean)
    .join("");
}

export function formatHitokotoCopyText(sentence: HitokotoSentence): string {
  const source = formatHitokotoSource(sentence);
  return source ? `${sentence.text} —— ${source}` : sentence.text;
}
