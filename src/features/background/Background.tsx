import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { createPortal } from "react-dom";
import { useAppConfig } from "@/config/hooks";
import { useIsMobile } from "@/hooks/useMobile";
import { useTheme } from "@/hooks/useTheme";
import {
  markBackgroundInitialReady,
  setBackgroundLoading,
  useBackgroundControl,
} from "./control";
import {
  backgroundSources,
  parseBackgroundAlignment,
  pickThemedUrl,
  shouldWaitForInitialBackground,
  type BackgroundSource,
} from "./sources";

const LOAD_TIMEOUT = 8_000;
const DECODE_TIMEOUT = 500;
const INITIAL_READY_TIMEOUT = 10_000;
const FADE = 600;
const visit = Date.now();

function waitForImageDecode(img: HTMLImageElement): Promise<void> {
  if (typeof img.decode !== "function") return Promise.resolve();
  return new Promise((resolve) => {
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve();
    };
    const timer = window.setTimeout(done, DECODE_TIMEOUT);
    img.decode().then(done, done);
  });
}

export function Background() {
  const config = useAppConfig();
  const isMobile = useIsMobile();
  const { appearance } = useTheme();
  const { reloadToken, uiHidden, initialReady } = useBackgroundControl();

  const videoUrl = useMemo(() => {
    if (!config.enableVideoBackground) return "";
    const candidate =
      isMobile && config.videoBackgroundUrlMobile.trim()
        ? config.videoBackgroundUrlMobile
        : config.videoBackgroundUrl;
    return pickThemedUrl(candidate, appearance);
  }, [
    config.enableVideoBackground,
    config.videoBackgroundUrl,
    config.videoBackgroundUrlMobile,
    isMobile,
    appearance,
  ]);

  const rotating =
    !videoUrl &&
    config.backgroundMode === "api" &&
    config.backgroundApiRefresh !== "visit";

  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!rotating) return;
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, [rotating]);

  const sources = useMemo(() => {
    if (videoUrl) return [];
    return backgroundSources(
      {
        mode: config.backgroundMode,
        apiUrl: config.backgroundApiUrl,
        apiUrlMobile: config.backgroundApiUrlMobile,
        refresh: config.backgroundApiRefresh,
        intervalMinutes: config.backgroundApiIntervalMinutes,
        cacheBust: config.backgroundApiCacheBust,
        imageUrl: config.backgroundImage,
        imageUrlMobile: config.backgroundImageMobile,
        appearance,
        isMobile,
      },
      now,
      visit,
      reloadToken
    );
  }, [
    videoUrl,
    config.backgroundMode,
    config.backgroundApiUrl,
    config.backgroundApiUrlMobile,
    config.backgroundApiRefresh,
    config.backgroundApiIntervalMinutes,
    config.backgroundApiCacheBust,
    config.backgroundImage,
    config.backgroundImageMobile,
    appearance,
    isMobile,
    now,
    reloadToken,
  ]);

  const signature = sources.map((source) => source.key).join("\n");
  const [attempt, setAttempt] = useState({ signature, index: 0 });
  const [shown, setShown] = useState<BackgroundSource[]>([]);
  const [instantKey, setInstantKey] = useState<string | null>(null);

  const mountedRef = useRef(true);
  const initialReadyRef = useRef(initialReady);
  initialReadyRef.current = initialReady;
  const hasShownRef = useRef(false);
  hasShownRef.current = shown.length > 0;
  const activeLoadingKeyRef = useRef<string | undefined>(undefined);
  const loadTimerRef = useRef<number | null>(null);
  const settlingKeysRef = useRef<Set<string>>(new Set());
  const imgNodesRef = useRef<Map<string, HTMLImageElement>>(new Map());

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const candidate = sources[attempt.signature === signature ? attempt.index : 0];
  const loading =
    candidate && candidate.key !== shown.at(-1)?.key ? candidate : null;
  const exhausted = !candidate;
  const preserveOnReloadFail =
    exhausted &&
    !!reloadToken &&
    config.backgroundMode === "api" &&
    shown.length > 0;
  const kept = preserveOnReloadFail
    ? shown.slice(-1)
    : shown.filter(
        (layer) =>
          layer.key !== loading?.key &&
          (!exhausted || sources.some((source) => source.key === layer.key))
      );
  const layers = loading ? [...kept, loading] : kept;
  const loadingKey = loading?.key;
  activeLoadingKeyRef.current = loadingKey;
  const isApiLoading = !!loading && loading.kind === "api";

  useEffect(() => {
    setBackgroundLoading(isApiLoading);
    return () => setBackgroundLoading(false);
  }, [isApiLoading]);

  const skip = useCallback(
    (key: string) =>
      setAttempt((previous) => {
        const index = previous.signature === signature ? previous.index : 0;
        return sources[index]?.key === key
          ? { signature, index: index + 1 }
          : previous;
      }),
    [signature, sources]
  );

  const handleLayerLoad = useCallback(
    (layer: BackgroundSource, img: HTMLImageElement) => {
      if (settlingKeysRef.current.has(layer.key)) return;
      settlingKeysRef.current.add(layer.key);

      if (
        activeLoadingKeyRef.current === layer.key &&
        loadTimerRef.current !== null
      ) {
        window.clearTimeout(loadTimerRef.current);
        loadTimerRef.current = null;
      }

      void waitForImageDecode(img).then(() => {
        settlingKeysRef.current.delete(layer.key);
        if (!mountedRef.current || activeLoadingKeyRef.current !== layer.key) {
          return;
        }
        const isFirstReveal = !hasShownRef.current && !initialReadyRef.current;
        setInstantKey(isFirstReveal ? layer.key : null);
        setShown((previous) => [
          ...previous.filter((item) => item.key !== layer.key).slice(-1),
          layer,
        ]);
      });
    },
    []
  );

  useEffect(() => {
    if (!loading) return;
    const img = imgNodesRef.current.get(loading.key);
    if (img && img.complete && img.naturalWidth > 0) {
      handleLayerLoad(loading, img);
    }
  }, [loading, handleLayerLoad]);

  useEffect(() => {
    if (!loadingKey) return;
    const timer = window.setTimeout(() => {
      loadTimerRef.current = null;
      setAttempt((previous) => {
        const index = previous.signature === signature ? previous.index : 0;
        return { signature, index: index + 1 };
      });
    }, LOAD_TIMEOUT);
    loadTimerRef.current = timer;
    return () => {
      window.clearTimeout(timer);
      if (loadTimerRef.current === timer) {
        loadTimerRef.current = null;
      }
    };
  }, [loadingKey, signature]);

  useEffect(() => {
    if (shown.length < 2) return;
    const timer = window.setTimeout(
      () => setShown((previous) => previous.slice(-1)),
      FADE
    );
    return () => window.clearTimeout(timer);
  }, [shown]);

  const dim = Math.min(60, Math.max(0, Number(config.backgroundDim) || 0)) / 100;
  const blur = Math.min(64, Math.max(0, Number(config.backgroundBlur) || 0));
  const { objectFit, objectPosition } = parseBackgroundAlignment(
    config.backgroundAlignment
  );

  const showGradient =
    !videoUrl &&
    (config.backgroundMode === "gradient" || (exhausted && kept.length === 0));

  const waitForInitialImage = shouldWaitForInitialBackground(videoUrl, sources);
  const initialSettled =
    !waitForInitialImage || showGradient || kept.length > 0;

  useEffect(() => {
    if (initialReady || !initialSettled) return;
    // Wait two animation frames after an image is committed at opacity: 1 so the
    // decoded bitmap is painted before the boot splash reveals the main UI.
    if (kept.length > 0 && typeof window.requestAnimationFrame === "function") {
      let raf2 = 0;
      const raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          markBackgroundInitialReady();
        });
      });
      return () => {
        window.cancelAnimationFrame(raf1);
        if (raf2) window.cancelAnimationFrame(raf2);
      };
    }
    markBackgroundInitialReady();
  }, [initialReady, initialSettled, kept.length]);

  useEffect(() => {
    if (initialReady) return;
    const timer = window.setTimeout(() => {
      markBackgroundInitialReady();
    }, INITIAL_READY_TIMEOUT);
    return () => window.clearTimeout(timer);
  }, [initialReady]);

  const content = (
    <div
      className="bg-root"
      data-gradient={showGradient ? "" : undefined}
      data-clear={uiHidden ? "" : undefined}
      aria-hidden="true"
      style={
        {
          "--bg-dim": dim,
          "--bg-blur": `${blur}px`,
        } as CSSProperties
      }
    >
      {videoUrl ? (
        <video
          key={videoUrl}
          className="bg-video"
          data-blurred={blur > 0 ? "" : undefined}
          style={{ objectFit, objectPosition }}
          src={videoUrl}
          autoPlay
          loop
          muted
          playsInline
        />
      ) : (
        layers.map((layer) => (
          <img
            key={layer.key}
            ref={(node) => {
              if (node) {
                imgNodesRef.current.set(layer.key, node);
              } else {
                imgNodesRef.current.delete(layer.key);
              }
            }}
            className="bg-image"
            data-ready={layer === loading ? undefined : ""}
            data-instant={instantKey === layer.key ? "" : undefined}
            data-blurred={blur > 0 ? "" : undefined}
            style={{ objectFit, objectPosition }}
            src={layer.src}
            alt=""
            decoding={layer === loading && !initialReady ? "sync" : "async"}
            fetchPriority={
              layer === loading && !initialReady ? "high" : undefined
            }
            referrerPolicy="no-referrer"
            draggable={false}
            onLoad={(event) => handleLayerLoad(layer, event.currentTarget)}
            onError={() => skip(layer.key)}
          />
        ))
      )}
      {(showGradient || !!videoUrl || kept.length > 0) && (
        <div className="bg-dim" />
      )}
    </div>
  );

  if (typeof document === "undefined") return content;
  return createPortal(content, document.body);
}
