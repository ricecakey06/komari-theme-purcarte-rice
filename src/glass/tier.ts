import { useSyncExternalStore } from "react";

export type Tier = "full" | "standard" | "simple";
export type TierChoice = Tier | "auto";
export interface GlassPreferences {
  tier: TierChoice;
  motion: "auto" | "off";
  particles: "auto" | "off";
}
export interface Capability {
  backdrop: boolean;
  refraction: boolean;
  reducedTransparency: boolean;
  reducedMotion: boolean;
}

const KEY = "purcarte-rice:glass";
const rank: Record<Tier, number> = { simple: 0, standard: 1, full: 2 };
const tiers: TierChoice[] = ["auto", "full", "standard", "simple"];
const queries = [
  "(prefers-reduced-transparency: reduce)",
  "(prefers-reduced-motion: reduce)",
];

export const bestTier = (capability: Capability): Tier =>
  !capability.backdrop ? "simple" : capability.refraction ? "full" : "standard";

/** `ceiling` is the most this device has drawn smoothly in this visit; it only limits the automatic choice. */
export function resolveTier(
  choice: TierChoice,
  capability: Capability,
  ceiling: Tier = "full"
): Tier {
  const best = bestTier(capability);
  if (choice === "auto") {
    return capability.reducedTransparency
      ? "simple"
      : rank[ceiling] < rank[best]
      ? ceiling
      : best;
  }
  return rank[choice] > rank[best] ? best : choice;
}

const SLOW_FRAME = 50;
const FRAME_WINDOW = 90;
/** True when most of the last ninety frames took over 50 ms (below 20 FPS). */
export const isJanky = (frames: readonly number[]) =>
  frames.length >= FRAME_WINDOW &&
  frames.filter((duration) => duration > SLOW_FRAME).length > frames.length / 2;

const matches = (query: string) =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia(query).matches;

type UserAgentData = { mobile: boolean; brands: { brand: string }[] };

/**
 * `navigator.userAgentData` is restricted to secure contexts (HTTPS / localhost), so plain HTTP
 * deployments must fall back to the desktop Chromium UA token to avoid silently disabling refraction.
 */
export function supportsDesktopChromium(
  agent: UserAgentData | undefined,
  userAgent: string
) {
  if (agent) {
    return (
      !agent.mobile &&
      agent.brands.some((item) => item.brand === "Chromium")
    );
  }
  return (
    /(?:Chrome|Chromium)\//.test(userAgent) &&
    !/Mobile|Android|iPhone|iPad|iPod/i.test(userAgent)
  );
}

function detect(): Capability {
  const backdrop =
    typeof CSS !== "undefined" &&
    typeof CSS.supports === "function" &&
    (CSS.supports("backdrop-filter", "blur(1px)") ||
      CSS.supports("-webkit-backdrop-filter", "blur(1px)"));
  const nav =
    typeof navigator !== "undefined"
      ? (navigator as Navigator & { userAgentData?: UserAgentData })
      : undefined;
  return {
    backdrop,
    refraction:
      backdrop && supportsDesktopChromium(nav?.userAgentData, nav?.userAgent ?? ""),
    reducedTransparency: matches(queries[0]),
    reducedMotion: matches(queries[1]),
  };
}

function stored(): GlassPreferences {
  if (typeof localStorage === "undefined") {
    return { tier: "auto", motion: "auto", particles: "auto" };
  }
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return {
      tier: tiers.includes(value.tier) ? value.tier : "auto",
      motion: value.motion === "off" ? "off" : "auto",
      particles: value.particles === "off" ? "off" : "auto",
    };
  } catch {
    return { tier: "auto", motion: "auto", particles: "auto" };
  }
}

let ceiling: Tier = "full";
let blurAllowed = true;
let initialized = false;

function snapshotOf(preferences: GlassPreferences) {
  const capability = detect();
  const resolved = blurAllowed
    ? resolveTier(preferences.tier, capability, ceiling)
    : "simple";
  const motion = preferences.motion !== "off" && !capability.reducedMotion;
  return {
    preferences,
    capability,
    tier: resolved,
    motion,
    particles: motion && preferences.particles !== "off",
  };
}

let state = snapshotOf(stored());
const listeners = new Set<() => void>();

function applyToDocument() {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.glass = state.tier;
  document.documentElement.dataset.motion = state.motion ? "on" : "off";
}

function publish(preferences: GlassPreferences) {
  state = snapshotOf(preferences);
  applyToDocument();
  listeners.forEach((listener) => listener());
}

export function setGlassPreferences(patch: Partial<GlassPreferences>) {
  const preferences = { ...state.preferences, ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(preferences));
  } catch {
    // Private browsing may refuse storage; the choice still applies to this visit.
  }
  publish(preferences);
}

/** Synchronises theme-level blur / liquid glass switches from Komari site config. */
export function setBlurAllowed(allowed: boolean) {
  if (blurAllowed === allowed) return;
  blurAllowed = allowed;
  publish(state.preferences);
}

/**
 * Watches frame times after load and while scrolling. If the automatic tier stutters,
 * it steps down one tier for the rest of the visit.
 */
function watchFrames() {
  let frames: number[] = [];
  let last = 0;
  let until = 0;
  const tick = (now: number) => {
    if (last && !document.hidden && now - last < 1_000) {
      frames = [...frames.slice(1 - FRAME_WINDOW), now - last];
    }
    last = now;
    if (
      state.preferences.tier === "auto" &&
      state.tier !== "simple" &&
      isJanky(frames)
    ) {
      ceiling = state.tier === "full" ? "standard" : "simple";
      frames = [];
      publish(state.preferences);
    }
    if (now < until && state.tier !== "simple") requestAnimationFrame(tick);
    else until = last = 0;
  };
  const watch = (duration: number) => {
    const running = until > 0;
    until = performance.now() + duration;
    if (!running) requestAnimationFrame(tick);
  };
  watch(10_000);
  window.addEventListener("scroll", () => watch(3_000), { passive: true });
}

function detectInitialScheme(): "light" | "dark" {
  try {
    const raw =
      typeof localStorage !== "undefined"
        ? localStorage.getItem("appearance")
        : null;
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed === "light" || parsed === "dark") {
        return parsed;
      }
    }
  } catch {
    // Ignore storage read or parse errors and fall back to system scheme.
  }
  return matches("(prefers-color-scheme: dark)") ? "dark" : "light";
}

export function initGlassAppearance() {
  if (typeof document !== "undefined" && !document.documentElement.dataset.scheme) {
    const scheme = detectInitialScheme();
    document.documentElement.dataset.scheme = scheme;
    document.documentElement.classList.toggle("dark", scheme === "dark");
  }
  publish(state.preferences);
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  if (typeof window.matchMedia !== "function") return;
  watchFrames();
  for (const query of queries) {
    window
      .matchMedia(query)
      .addEventListener("change", () => publish(state.preferences));
  }
  if (!window.matchMedia("(hover: hover)").matches) return;
  let frame = 0;
  document.addEventListener(
    "pointermove",
    (event) => {
      if (frame || state.tier !== "full" || !state.motion) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const target =
          event.target instanceof Element
            ? event.target.closest<HTMLElement>(
                ":is(.glass, .surface)[data-interactive]"
              )
            : null;
        if (!target) return;
        const box = target.getBoundingClientRect();
        target.style.setProperty("--mx", `${event.clientX - box.left}px`);
        target.style.setProperty("--my", `${event.clientY - box.top}px`);
      });
    },
    { passive: true }
  );
}

export const motionEnabled = () => state.motion;
export const useGlassAppearance = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state
  );
