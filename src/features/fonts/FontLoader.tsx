import { useEffect, useMemo } from "react";
import { useAppConfig } from "@/config/hooks";
import {
  GOOGLE_FONT_MIRRORS,
  resolveFontPlan,
} from "./catalog";
import { setFontLoadStatus } from "./status";

const MIRROR_CACHE_KEY = "purcarte-rice:font-mirror";
const LOAD_TIMEOUT_MS = 3_500;
const KNOWN_GOOGLE_ORIGINS = new Set(
  Object.values(GOOGLE_FONT_MIRRORS).map((item) => item.origin)
);

function getCachedMirrorOrigin(): string | null {
  try {
    const value = sessionStorage.getItem(MIRROR_CACHE_KEY);
    return value && KNOWN_GOOGLE_ORIGINS.has(value) ? value : null;
  } catch {
    return null;
  }
}

function rememberMirrorOrigin(url: string) {
  try {
    const origin = new URL(url, window.location.href).origin;
    if (KNOWN_GOOGLE_ORIGINS.has(origin)) {
      sessionStorage.setItem(MIRROR_CACHE_KEY, origin);
    }
  } catch {
    // Ignore invalid URL or disabled storage
  }
}

function hostOf(url: string): string {
  try {
    return new URL(url, window.location.href).host;
  } catch {
    return url;
  }
}

type AttemptOutcome =
  | { ok: true; link: HTMLLinkElement; url: string }
  | { ok: false; timedOut: boolean; origin: string | null };

function tryLoadStylesheet(
  url: string,
  slotId: string
): { promise: Promise<AttemptOutcome>; abort: () => void } {
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = url;
  link.crossOrigin = "anonymous";
  link.dataset.purcarteFontSlot = slotId;

  let origin: string | null = null;
  try {
    origin = new URL(url, window.location.href).origin;
  } catch {
    origin = null;
  }

  let settled = false;
  let timer = 0;

  const cleanupListeners = () => {
    window.clearTimeout(timer);
    link.onload = null;
    link.onerror = null;
  };

  let resolvePromise: (outcome: AttemptOutcome) => void = () => {};
  const promise = new Promise<AttemptOutcome>((resolve) => {
    resolvePromise = resolve;
  });

  link.onload = () => {
    if (settled) return;
    settled = true;
    cleanupListeners();
    resolvePromise({ ok: true, link, url });
  };

  link.onerror = () => {
    if (settled) return;
    settled = true;
    cleanupListeners();
    link.remove();
    resolvePromise({ ok: false, timedOut: false, origin });
  };

  timer = window.setTimeout(() => {
    if (settled) return;
    settled = true;
    cleanupListeners();
    link.remove();
    resolvePromise({ ok: false, timedOut: true, origin });
  }, LOAD_TIMEOUT_MS);

  document.head.appendChild(link);

  return {
    promise,
    abort: () => {
      if (settled) return;
      settled = true;
      cleanupListeners();
      link.remove();
    },
  };
}

/**
 * Loads active webfont stylesheets with per-mirror timeout & automatic failover
 * so Google Fonts and China CDN fonts both load smoothly without blocking render.
 */
export function FontLoader() {
  const {
    fontPreset,
    fontMirror,
    fontCustomMirrorOrigin,
    customGoogleFont,
    customFontCssUrl,
    customFontFamily,
  } = useAppConfig();

  const plan = useMemo(
    () =>
      resolveFontPlan(
        {
          preset: fontPreset,
          mirror: fontMirror,
          customMirrorOrigin: fontCustomMirrorOrigin,
          customGoogleFont,
          customFontCssUrl,
          customFontFamily,
        },
        typeof window !== "undefined" ? getCachedMirrorOrigin() : null
      ),
    [
      fontPreset,
      fontMirror,
      fontCustomMirrorOrigin,
      customGoogleFont,
      customFontCssUrl,
      customFontFamily,
    ]
  );

  const planSignature = useMemo(
    () => JSON.stringify({ f: plan.fontFamily, g: plan.stylesheetGroups }),
    [plan]
  );

  useEffect(() => {
    let cancelled = false;
    const activeAborters: Array<() => void> = [];
    const newLinks: HTMLLinkElement[] = [];

    const removeOldLinks = (keep: readonly HTMLLinkElement[]) => {
      const keepSet = new Set(keep);
      document
        .querySelectorAll<HTMLLinkElement>("link[data-purcarte-font-slot]")
        .forEach((node) => {
          if (!keepSet.has(node)) node.remove();
        });
    };

    if (plan.stylesheetGroups.length === 0) {
      removeOldLinks([]);
      setFontLoadStatus({
        phase: "ready",
        activeSources: ["系统本地字体"],
        fontFamily: plan.fontFamily,
      });
      return;
    }

    setFontLoadStatus({
      phase: "loading",
      activeSources: [],
      fontFamily: plan.fontFamily,
    });

    const loadGroup = async (
      candidates: readonly string[],
      groupIndex: number
    ): Promise<string | null> => {
      const timedOutOrigins = new Set<string>();
      const slotId = `${Date.now()}-${groupIndex}`;

      for (const candidate of candidates) {
        if (cancelled) return null;

        let candidateOrigin: string | null = null;
        try {
          candidateOrigin = new URL(candidate, window.location.href).origin;
        } catch {
          candidateOrigin = null;
        }

        if (candidateOrigin && timedOutOrigins.has(candidateOrigin)) {
          continue;
        }

        // Reuse an already-mounted identical stylesheet immediately
        const existing = Array.from(
          document.querySelectorAll<HTMLLinkElement>(
            "link[data-purcarte-font-slot]"
          )
        ).find((el) => el.href === candidate);
        if (existing) {
          newLinks.push(existing);
          rememberMirrorOrigin(candidate);
          return hostOf(candidate);
        }

        const attempt = tryLoadStylesheet(candidate, slotId);
        activeAborters.push(attempt.abort);
        const outcome = await attempt.promise;
        if (cancelled) {
          if (outcome.ok) outcome.link.remove();
          return null;
        }

        if (outcome.ok) {
          newLinks.push(outcome.link);
          rememberMirrorOrigin(outcome.url);
          return hostOf(outcome.url);
        }

        if (outcome.timedOut && outcome.origin) {
          timedOutOrigins.add(outcome.origin);
        }
      }

      return null;
    };

    void Promise.all(
      plan.stylesheetGroups.map((candidates, idx) => loadGroup(candidates, idx))
    ).then((results) => {
      if (cancelled) return;
      const activeSources = results.filter((src): src is string => Boolean(src));
      removeOldLinks(newLinks);
      setFontLoadStatus({
        phase: activeSources.length > 0 ? "ready" : "fallback",
        activeSources,
        fontFamily: plan.fontFamily,
      });
    });

    return () => {
      cancelled = true;
      for (const abort of activeAborters) abort();
    };
  }, [planSignature, plan.fontFamily, plan.stylesheetGroups]);

  return null;
}
