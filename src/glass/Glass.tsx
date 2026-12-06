import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { CSSProperties, ElementType, HTMLAttributes, Ref } from "react";
import { cn } from "@/utils";
import { displacementMap } from "./refraction";
import { useGlassAppearance } from "./tier";

type Size = "regular" | "large";
/** Larger pieces read as thicker glass: heavier frost, wider bevel and stronger optical bend. */
const optics: Record<
  Size,
  { frost: number; bevel: number; bend: number; spread: number; rimBlur: number }
> = {
  regular: { frost: 5.5, bevel: 14, bend: 34, spread: 0.08, rimBlur: 1 },
  large: { frost: 11, bevel: 20, bend: 42, spread: 0.07, rimBlur: 1.1 },
};

export interface GlassProps extends HTMLAttributes<HTMLElement> {
  ref?: Ref<HTMLElement>;
  as?: ElementType;
  size?: Size;
  shape?: "capsule";
  /** Adds the pointer light and the press response. Use on links and buttons. */
  interactive?: boolean;
  /** Bends the backdrop along the rim in the full tier. */
  refract?: boolean;
}

interface Lens {
  width: number;
  height: number;
  map: string;
  serial: number;
}

function useLens(enabled: boolean, bevel: number) {
  const ref = useRef<HTMLElement | null>(null);
  const [lens, setLens] = useState<Lens | null>(null);
  useEffect(() => {
    const node = ref.current;
    if (!enabled || !node || typeof ResizeObserver === "undefined") return;
    let timer = 0;
    const measure = () => {
      const width = node.offsetWidth;
      const height = node.offsetHeight;
      const radius =
        Number.parseFloat(getComputedStyle(node).borderTopLeftRadius) || 0;
      const map = displacementMap(
        width,
        height,
        radius,
        Math.min(bevel, width / 2, height / 2)
      );
      setLens((previous) =>
        map ? { width, height, map, serial: (previous?.serial ?? 0) + 1 } : null
      );
    };
    const observer = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(measure, 60);
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [enabled, bevel]);
  return [ref, enabled ? lens : null] as const;
}

/**
 * Liquid Glass for the control layer: bars, floating buttons, popovers and Hitokoto capsules.
 * Content belongs on a Surface, and controls placed on glass use fills rather than more glass.
 */
export function Glass({
  ref: forwardedRef,
  as: Tag = "div",
  size = "regular",
  shape,
  interactive,
  refract,
  className,
  style,
  children,
  ...rest
}: GlassProps) {
  const { tier } = useGlassAppearance();
  const baseId = `lens-${useId().replace(/[^\w-]/g, "")}`;
  const { frost, bevel, bend, spread, rimBlur } = optics[size];
  const [lensRef, lens] = useLens(!!refract && tier === "full", bevel);
  const bindRef = useCallback(
    (node: HTMLElement | null) => {
      lensRef.current = node;
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef && "current" in forwardedRef) {
        (forwardedRef as { current: HTMLElement | null }).current = node;
      }
    },
    [forwardedRef, lensRef]
  );
  const id = lens ? `${baseId}-${lens.serial}` : baseId;
  return (
    <Tag
      ref={bindRef}
      className={cn("glass", className)}
      data-size={size}
      data-shape={shape}
      data-interactive={interactive ? "" : undefined}
      data-refract={lens ? "" : undefined}
      style={
        lens
          ? ({ ...style, "--refract": `url(#${id})` } as CSSProperties)
          : style
      }
      {...rest}
    >
      {lens && (
        <svg className="glass-lens" aria-hidden="true">
          <filter
            id={id}
            filterUnits="userSpaceOnUse"
            primitiveUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
            x={0}
            y={0}
            width={lens.width}
            height={lens.height}
          >
            <feImage
              href={lens.map}
              x={0}
              y={0}
              width={lens.width}
              height={lens.height}
              preserveAspectRatio="none"
              result="map"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="map"
              scale={bend}
              xChannelSelector="R"
              yChannelSelector="G"
              result="bentG"
            />
            <feGaussianBlur
              in="bentG"
              stdDeviation={frost}
              edgeMode="duplicate"
            />
            <feComponentTransfer result="frost">
              <feFuncA type="linear" slope={0} intercept={1} />
            </feComponentTransfer>
            <feDisplacementMap
              in="SourceGraphic"
              in2="map"
              scale={bend * (1 - spread)}
              xChannelSelector="R"
              yChannelSelector="G"
              result="bentR"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="map"
              scale={bend * (1 + spread)}
              xChannelSelector="R"
              yChannelSelector="G"
              result="bentB"
            />
            <feColorMatrix
              in="bentR"
              type="matrix"
              values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0 1"
              result="rCh"
            />
            <feColorMatrix
              in="bentG"
              type="matrix"
              values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 0 1"
              result="gCh"
            />
            <feColorMatrix
              in="bentB"
              type="matrix"
              values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 0 1"
              result="bCh"
            />
            <feBlend in="rCh" in2="gCh" mode="screen" result="rg" />
            <feBlend in="rg" in2="bCh" mode="screen" result="prism" />
            <feGaussianBlur
              in="prism"
              stdDeviation={rimBlur}
              edgeMode="duplicate"
            />
            <feComponentTransfer result="rim">
              <feFuncA type="linear" slope={0} intercept={1} />
            </feComponentTransfer>
            <feColorMatrix
              in="map"
              type="matrix"
              values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 1 0 0"
              result="mask"
            />
            <feComposite in="rim" in2="mask" operator="in" result="edge" />
            <feMerge>
              <feMergeNode in="frost" />
              <feMergeNode in="edge" />
            </feMerge>
          </filter>
        </svg>
      )}
      {children}
    </Tag>
  );
}
