import type {
  BackgroundApiRefresh,
  BackgroundMode,
} from "@/config/default";

export interface BackgroundResolveInput {
  mode: BackgroundMode;
  apiUrl: string;
  apiUrlMobile: string;
  refresh: BackgroundApiRefresh;
  intervalMinutes: number;
  cacheBust: boolean;
  imageUrl: string;
  imageUrlMobile: string;
  appearance: "light" | "dark";
  isMobile: boolean;
}

export interface BackgroundSource {
  key: string;
  src: string;
  kind: "api" | "image";
}

/** Picks the light or dark variant from a `light|dark` pipe-delimited URL string. */
export function pickThemedUrl(
  raw: string | undefined | null,
  appearance: "light" | "dark"
): string {
  if (!raw) return "";
  const parts = raw
    .split("|")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
  if (parts.length === 0) return "";
  if (parts.length >= 2) {
    return appearance === "dark" ? parts[1] : parts[0];
  }
  return parts[0];
}

/** Parses an absolute or same-origin relative URL string safely. */
export function parseImageUrl(raw: string, baseOrigin = "https://localhost"): URL | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed, baseOrigin);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function resolveActiveApiUrl(input: Pick<
  BackgroundResolveInput,
  "apiUrl" | "apiUrlMobile" | "appearance" | "isMobile"
>): string {
  const candidate =
    input.isMobile && input.apiUrlMobile.trim()
      ? input.apiUrlMobile
      : input.apiUrl;
  return pickThemedUrl(candidate, input.appearance);
}

export function resolveActiveStaticImageUrl(input: Pick<
  BackgroundResolveInput,
  "imageUrl" | "imageUrlMobile" | "appearance" | "isMobile"
>): string {
  const candidate =
    input.isMobile && input.imageUrlMobile.trim()
      ? input.imageUrlMobile
      : input.imageUrl;
  return pickThemedUrl(candidate, input.appearance);
}

/** True when a valid random image API URL is active and can be manually refreshed. */
export function canRefreshBackground(input: Pick<
  BackgroundResolveInput,
  "mode" | "apiUrl" | "apiUrlMobile" | "appearance" | "isMobile"
>): boolean {
  if (input.mode !== "api") return false;
  const raw = resolveActiveApiUrl(input);
  return parseImageUrl(raw) !== null;
}

function formatLocalDay(now: number): string {
  const date = new Date(now);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Builds background candidates in fallback order:
 * 1. Random image API (when mode === "api" and URL is valid)
 * 2. Static background image (when mode !== "gradient" and URL is configured)
 * When empty or all candidates fail, the built-in dual-scheme gradient is shown.
 */
export function backgroundSources(
  input: BackgroundResolveInput,
  now: number,
  visitId: number,
  reloadToken: string | null = null,
  baseOrigin?: string
): BackgroundSource[] {
  const origin =
    baseOrigin ??
    (typeof window !== "undefined" ? window.location.origin : "https://localhost");
  const sources: BackgroundSource[] = [];

  if (input.mode === "api") {
    const rawApi = resolveActiveApiUrl(input);
    const parsed = parseImageUrl(rawApi, origin);
    const isAbsolute = /^https?:\/\//i.test(rawApi.trim());
    if (parsed) {
      const formatHref = (url: URL) =>
        isAbsolute ? url.href : `${url.pathname}${url.search}${url.hash}`;

      if (reloadToken) {
        const busted = new URL(parsed.href);
        busted.searchParams.set("_", reloadToken);
        const bustedSrc = formatHref(busted);
        sources.push({
          key: `api:reload:${reloadToken}:${bustedSrc}`,
          src: bustedSrc,
          kind: "api",
        });
        if (!input.cacheBust) {
          const cleanSrc = formatHref(parsed);
          sources.push({
            key: `api:reload-clean:${reloadToken}:${cleanSrc}`,
            src: cleanSrc,
            kind: "api",
          });
        }
      } else {
        const interval = Math.min(
          1440,
          Math.max(1, Number(input.intervalMinutes) || 30)
        );
        const turn =
          input.refresh === "interval"
            ? Math.floor(now / (interval * 60_000))
            : input.refresh === "daily"
            ? formatLocalDay(now)
            : visitId;
        const url = new URL(parsed.href);
        if (input.cacheBust) {
          url.searchParams.set("_", String(turn));
        }
        const href = formatHref(url);
        sources.push({
          key: `api:${turn}:${href}`,
          src: href,
          kind: "api",
        });
      }
    }
  }

  if (input.mode !== "gradient") {
    const staticUrl = resolveActiveStaticImageUrl(input);
    if (staticUrl) {
      sources.push({
        key: `image:${staticUrl}`,
        src: staticUrl,
        kind: "image",
      });
    }
  }

  return sources;
}

/**
 * True when initial page entry should wait for a background image (random API or
 * static image) to decode before revealing the main UI shell, preventing a flash
 * of the solid fallback backdrop.
 */
export function shouldWaitForInitialBackground(
  videoUrl: string,
  sources: readonly BackgroundSource[]
): boolean {
  return !videoUrl && sources.length > 0;
}

/** Parses PurCarte's `size,position` alignment string into CSS object-fit and object-position. */
export function parseBackgroundAlignment(raw: string | undefined): {
  objectFit: "cover" | "contain" | "fill";
  objectPosition: string;
} {
  const [rawSize = "cover", rawPosition = "center"] = (raw || "cover,center")
    .split(",")
    .map((part) => part.trim().toLowerCase());
  const objectFit =
    rawSize === "contain" || rawSize === "fill" ? rawSize : "cover";
  const allowedPositions = new Set([
    "center",
    "top",
    "bottom",
    "left",
    "right",
    "top left",
    "top right",
    "bottom left",
    "bottom right",
  ]);
  const objectPosition = allowedPositions.has(rawPosition)
    ? rawPosition
    : "center";
  return { objectFit, objectPosition };
}
