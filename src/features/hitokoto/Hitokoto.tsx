import { Check, Copy, Quote, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAppConfig, useLocale } from "@/config/hooks";
import { Glass } from "@/glass/Glass";
import { useIdleReady } from "@/hooks/useLazyLoad";
import {
  buildHitokotoUrl,
  formatHitokotoCopyText,
  formatHitokotoSource,
  type HitokotoSentence,
} from "./helpers";

const STORAGE_KEY = "purcarte-rice:hitokoto";
const TIMEOUT_MS = 3_000;
const COOLDOWN_MS = 3_000;

interface CachedEntry {
  url: string;
  sentence: HitokotoSentence;
}

function readCached(expectedUrl?: string): HitokotoSentence | undefined {
  if (typeof sessionStorage === "undefined") return undefined;
  try {
    const parsed = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null") as
      | CachedEntry
      | HitokotoSentence
      | null;
    if (!parsed) return undefined;
    if ("sentence" in parsed && parsed.sentence) {
      if (expectedUrl && parsed.url !== expectedUrl) return undefined;
      return typeof parsed.sentence.text === "string" &&
        typeof parsed.sentence.uuid === "string"
        ? parsed.sentence
        : undefined;
    }
    if (
      !expectedUrl &&
      "text" in parsed &&
      typeof parsed.text === "string" &&
      typeof parsed.uuid === "string"
    ) {
      return parsed;
    }
    return undefined;
  } catch {
    return undefined;
  }
}

function writeCached(url: string, sentence: HitokotoSentence) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ url, sentence }));
  } catch {
    // Ignore storage quota / privacy mode errors.
  }
}

async function fetchSentence(
  url: string,
  externalSignal: AbortSignal
): Promise<HitokotoSentence> {
  const timeoutController = new AbortController();
  const timer = window.setTimeout(() => timeoutController.abort(), TIMEOUT_MS);
  const onExternalAbort = () => timeoutController.abort();
  externalSignal.addEventListener("abort", onExternalAbort, { once: true });

  try {
    const response = await fetch(url, {
      signal: timeoutController.signal,
      credentials: "omit",
      referrerPolicy: "no-referrer",
      cache: "no-store",
    });
    const data = response.ok ? await response.json() : null;
    if (typeof data?.hitokoto !== "string" || typeof data.uuid !== "string") {
      throw new Error("一言接口没有返回有效句子");
    }
    const sentence: HitokotoSentence = {
      uuid: data.uuid,
      text: data.hitokoto,
      from: typeof data.from === "string" && data.from.trim() ? data.from : null,
      who:
        typeof data.from_who === "string" && data.from_who.trim()
          ? data.from_who
          : null,
    };
    writeCached(url, sentence);
    return sentence;
  } catch (error) {
    if (externalSignal.aborted) throw error;
    const fallback = readCached();
    if (fallback) return fallback;
    throw error;
  } finally {
    window.clearTimeout(timer);
    externalSignal.removeEventListener("abort", onExternalAbort);
  }
}

/**
 * Hitokoto quote display.
 * - `inline`: embeds seamlessly inside the unified Liquid Glass Footer bar.
 * - standalone (default): renders as a single refined floating glass capsule when the footer is hidden/fixed.
 */
export function Hitokoto({ inline = false }: { inline?: boolean }) {
  const {
    enableHitokoto,
    hitokotoLine,
    hitokotoCustomEndpoint,
    hitokotoCategories,
    hitokotoMaxLength,
  } = useAppConfig();
  const { t } = useLocale();

  const url = useMemo(
    () =>
      enableHitokoto
        ? buildHitokotoUrl({
            line: hitokotoLine,
            customEndpoint: hitokotoCustomEndpoint,
            categories: hitokotoCategories,
            maxLength: hitokotoMaxLength,
          })
        : null,
    [
      enableHitokoto,
      hitokotoLine,
      hitokotoCustomEndpoint,
      hitokotoCategories,
      hitokotoMaxLength,
    ]
  );

  const [sentence, setSentence] = useState<HitokotoSentence | undefined>(() =>
    url ? readCached(url) ?? readCached() : undefined
  );
  const [isFetching, setIsFetching] = useState(false);
  const [copied, setCopied] = useState(false);
  const lastFetchAtRef = useRef(0);
  const controllerRef = useRef<AbortController | null>(null);

  const load = useCallback(
    async (targetUrl: string, force: boolean) => {
      if (!force) {
        const existing = readCached(targetUrl);
        if (existing) {
          setSentence(existing);
          return;
        }
      }
      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;
      setIsFetching(true);
      try {
        const next = await fetchSentence(targetUrl, controller.signal);
        if (!controller.signal.aborted) {
          setSentence(next);
          lastFetchAtRef.current = Date.now();
        }
      } catch {
        if (!controller.signal.aborted) {
          lastFetchAtRef.current = Date.now();
        }
      } finally {
        if (controllerRef.current === controller) {
          setIsFetching(false);
        }
      }
    },
    []
  );

  const idleReady = useIdleReady(Boolean(url), 400);

  useEffect(() => {
    if (!url) return;
    const cached = readCached(url);
    if (cached) {
      setSentence(cached);
      return;
    }
    if (!idleReady) return;
    void load(url, false);
    return () => {
      controllerRef.current?.abort();
    };
  }, [url, idleReady, load]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1_500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  if (!enableHitokoto || !url || !sentence) return null;

  const source = formatHitokotoSource(sentence);
  const handleNext = () => {
    if (isFetching) return;
    if (Date.now() - lastFetchAtRef.current < COOLDOWN_MS) return;
    void load(url, true);
  };

  const handleCopy = () => {
    const line = formatHitokotoCopyText(sentence);
    void navigator.clipboard
      ?.writeText(line)
      .then(() => setCopied(true), () => undefined);
  };

  const quoteBody = (
    <>
      <span
        className="hidden sm:inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-(--tg-fill) opacity-75"
        aria-hidden="true"
      >
        <Quote size={12} />
      </span>
      <p
        key={sentence.uuid}
        className="tg-quote-swap min-w-0 flex-1 text-[13px] sm:text-sm leading-relaxed"
      >
        <a
          href={`https://hitokoto.cn?uuid=${encodeURIComponent(sentence.uuid)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium hover:underline underline-offset-4"
        >
          {sentence.text}
        </a>
        {source && (
          <span className="ml-2 text-xs opacity-60 whitespace-nowrap">
            — {source}
          </span>
        )}
      </p>
      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          className="tg-btn shrink-0"
          data-size="small"
          data-icon=""
          data-variant="ghost"
          aria-label={copied ? t("hitokoto.copied") : t("hitokoto.copy")}
          title={copied ? t("hitokoto.copied") : t("hitokoto.copy")}
          onClick={handleCopy}
        >
          <span key={copied ? "copied" : "copy"} className="tg-icon-swap">
            {copied ? (
              <Check
                size={13}
                style={{ color: "var(--tg-ok)" }}
                aria-hidden="true"
              />
            ) : (
              <Copy size={13} aria-hidden="true" />
            )}
          </span>
        </button>
        <button
          type="button"
          className="tg-btn shrink-0"
          data-size="small"
          data-icon=""
          data-variant="ghost"
          aria-label={t("hitokoto.next")}
          title={t("hitokoto.next")}
          disabled={isFetching}
          onClick={handleNext}
        >
          <RefreshCw
            size={13}
            className={
              isFetching
                ? "tg-spinning"
                : "transition-transform duration-300 hover:rotate-90"
            }
            aria-hidden="true"
          />
        </button>
      </div>
    </>
  );

  if (inline) {
    return (
      <div
        data-hitokoto-inline=""
        role="region"
        aria-label={t("hitokoto._")}
        className="flex min-w-0 flex-1 items-center gap-2.5"
      >
        {quoteBody}
      </div>
    );
  }

  return (
    <div
      className="mt-5 mb-4 flex justify-center px-3"
      role="region"
      aria-label={t("hitokoto._")}
    >
      <Glass
        shape="capsule"
        refract
        className="tg-footer-enter flex max-w-full items-center gap-2.5 py-2 pl-3.5 pr-2 sm:pl-4"
      >
        {quoteBody}
      </Glass>
    </div>
  );
}
