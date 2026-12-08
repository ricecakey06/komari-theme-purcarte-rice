import { lazy, Suspense, type ReactNode, useMemo, useEffect } from "react";
import { useAppConfig } from "@/config/hooks";
import { useTheme } from "@/hooks/useTheme";
import { setBlurAllowed, useGlassAppearance } from "@/glass/tier";
import { Background } from "@/features/background/Background";
import { useBackgroundControl } from "@/features/background/control";
import { FontLoader } from "@/features/fonts/FontLoader";
import { resolveFontPlan } from "@/features/fonts/catalog";
import { useIdleReady } from "@/hooks/useLazyLoad";
import { loadSeasonalParticles } from "@/utils/preload";

const SeasonalParticles = lazy(() =>
  loadSeasonalParticles().then((mod) => ({ default: mod.SeasonalParticles }))
);

export function DynamicContent({ children }: { children: ReactNode }) {
  const config = useAppConfig();
  const { appearance } = useTheme();
  const { initialReady } = useBackgroundControl();
  const { particles: localParticlesEnabled, motion } = useGlassAppearance();
  const shouldMountParticles = useIdleReady(
    initialReady && config.enableParticles && localParticlesEnabled && motion
  );

  const dynamicStyles = useMemo(() => {
    if (!config) return "";
    const {
      mainWidth,
      enableBlur,
      blurValue,
      blurBackgroundColor,
      fontPreset,
      fontMirror,
      fontCustomMirrorOrigin,
      customGoogleFont,
      customFontCssUrl,
      customFontFamily,
    } = config;
    const styles: string[] = [];

    const fontPlan = resolveFontPlan({
      preset: fontPreset,
      mirror: fontMirror,
      customMirrorOrigin: fontCustomMirrorOrigin,
      customGoogleFont,
      customFontCssUrl,
      customFontFamily,
    });

    styles.push(`--main-width: ${mainWidth}vw;`);
    styles.push(`--purcarte-blur: ${enableBlur ? blurValue : 0}px;`);
    styles.push(`--purcarte-font-family: ${fontPlan.fontFamily};`);
    styles.push(`--font-sans: ${fontPlan.fontFamily};`);

    const colors = blurBackgroundColor.split("|").map((color) => color.trim());
    if (colors.length >= 2) {
      styles.push(`--card-light: ${colors[0]};`);
      styles.push(`--card-dark: ${colors[1]};`);
    } else if (colors.length === 1 && colors[0]) {
      styles.push(`--card-light: ${colors[0]};`);
      styles.push(`--card-dark: ${colors[0]};`);
    }

    return `:root { ${styles.join(" ")} }
:root .radix-themes, .radix-themes { --default-font-family: var(--purcarte-font-family); --heading-font-family: var(--purcarte-font-family); --strong-font-family: var(--purcarte-font-family); --quote-font-family: var(--purcarte-font-family); }
html, body { font-family: var(--purcarte-font-family); }`;
  }, [config]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.scheme = appearance;
    root.dataset.liquidGlass = config.enableLiquidGlass ? "on" : "off";
    root.classList.toggle("dark", appearance === "dark");
    setBlurAllowed(config.enableBlur && config.blurValue > 0);
  }, [appearance, config.enableLiquidGlass, config.enableBlur, config.blurValue]);

  return (
    <>
      <style>{dynamicStyles}</style>
      <FontLoader />
      <Background />
      {shouldMountParticles && (
        <Suspense fallback={null}>
          <SeasonalParticles />
        </Suspense>
      )}
      {children}
    </>
  );
}
