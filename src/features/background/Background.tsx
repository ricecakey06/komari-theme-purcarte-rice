import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { createPortal } from "react-dom";
import { useAppConfig } from "@/config/hooks";
import { useIsMobile } from "@/hooks/useMobile";
import { useTheme } from "@/hooks/useTheme";
import { setBackgroundLoading, useBackgroundControl } from "./control";
import {
  backgroundSources,
  parseBackgroundAlignment,
  pickThemedUrl,
  type BackgroundSource,
} from "./sources";

const LOAD_TIMEOUT = 8_000;
const FADE = 600;
const visit = Date.now();

export function Background() {
  const config = useAppConfig();
  const isMobile = useIsMobile();
  const { appearance } = useTheme();
  const { reloadToken, uiHidden } = useBackgroundControl();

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
  const isApiLoading = !!loading && loading.kind === "api";

  useEffect(() => {
    setBackgroundLoading(isApiLoading);
    return () => setBackgroundLoading(false);
  }, [isApiLoading]);

  const skip = (key: string) =>
    setAttempt((previous) => {
      const index = previous.signature === signature ? previous.index : 0;
      return sources[index]?.key === key
        ? { signature, index: index + 1 }
        : previous;
    });

  useEffect(() => {
    if (!loadingKey) return;
    const timer = window.setTimeout(
      () =>
        setAttempt((previous) => {
          const index = previous.signature === signature ? previous.index : 0;
          return { signature, index: index + 1 };
        }),
      LOAD_TIMEOUT
    );
    return () => window.clearTimeout(timer);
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
            className="bg-image"
            data-ready={layer === loading ? undefined : ""}
            data-blurred={blur > 0 ? "" : undefined}
            style={{ objectFit, objectPosition }}
            src={layer.src}
            alt=""
            decoding="async"
            referrerPolicy="no-referrer"
            draggable={false}
            onLoad={() =>
              setShown((previous) => [
                ...previous.filter((item) => item.key !== layer.key).slice(-1),
                layer,
              ])
            }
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
