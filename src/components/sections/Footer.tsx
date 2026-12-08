import { forwardRef, lazy, Suspense } from "react";
import { useAppConfig, useLocale } from "@/config/hooks";
import { Card } from "../ui/card";
import { Glass } from "@/glass/Glass";
import { cn } from "@/utils";
import { useIsMobile } from "@/hooks/useMobile";
import { loadHitokoto } from "@/utils/preload";

const Hitokoto = lazy(() =>
  loadHitokoto().then((mod) => ({ default: mod.Hitokoto }))
);

const Footer = forwardRef<
  HTMLElement,
  {
    isSettingsOpen: boolean;
  }
>(({ isSettingsOpen }, ref) => {
  const { t } = useLocale();
  const { selectedFooterStyle, enableLiquidGlass, enableHitokoto } =
    useAppConfig();
  const isMobile = useIsMobile();

  const credits = (
    <div className="flex flex-wrap items-center justify-center gap-x-1 gap-y-1 text-xs shrink-0">
      <span className="opacity-55">{t("footer.poweredBy")}</span>
      <a
        href="https://github.com/komari-monitor/komari"
        target="_blank"
        rel="noopener noreferrer"
        className="footer-credit-link"
      >
        Komari Monitor
      </a>
      <span className="opacity-35 select-none" aria-hidden="true">
        ·
      </span>
      <span className="opacity-55">{t("footer.themeBy")}</span>
      <a
        href="https://github.com/ricecakey06/komari-theme-purcarte-rice"
        target="_blank"
        rel="noopener noreferrer"
        className="footer-credit-link"
      >
        Purcarte-Rice
      </a>
    </div>
  );

  if (selectedFooterStyle === "followContent" && enableLiquidGlass) {
    return (
      <footer
        ref={ref}
        className="mx-auto mt-5 mb-20 flex w-(--main-width) max-w-screen-2xl justify-center sm:mb-8"
      >
        <Glass
          refract
          className={cn(
            "footer-bar tg-footer-enter flex flex-col gap-2.5 px-4 py-3 md:flex-row md:items-center md:justify-between md:gap-4 md:px-5 md:py-2",
            enableHitokoto ? "w-full" : "w-auto"
          )}
        >
          {enableHitokoto && (
            <Suspense fallback={null}>
              <Hitokoto inline />
            </Suspense>
          )}
          {enableHitokoto && (
            <div className="footer-bar-sep" aria-hidden="true" />
          )}
          <div className="flex items-center justify-center md:justify-end shrink-0">
            {credits}
          </div>
        </Glass>
      </footer>
    );
  }

  return (
    <footer
      ref={ref}
      className={cn(
        selectedFooterStyle === "levitation"
          ? "fixed"
          : selectedFooterStyle === "followContent"
          ? "mx-auto mt-5 mb-6 w-(--main-width) max-w-screen-2xl"
          : "",
        "bottom-0 left-0 right-0 flex z-10"
      )}
      style={{
        right: isSettingsOpen && !isMobile ? "var(--setting-width)" : "0",
      }}
    >
      <Card
        className={cn(
          selectedFooterStyle !== "followContent" ? "rounded-none!" : "",
          "flex w-full flex-col items-center justify-between gap-2.5 px-5 py-2.5 md:flex-row"
        )}
      >
        {selectedFooterStyle === "followContent" && enableHitokoto && (
          <Suspense fallback={null}>
            <Hitokoto inline />
          </Suspense>
        )}
        <div className="flex items-center justify-center w-full md:w-auto">
          {credits}
        </div>
      </Card>
    </footer>
  );
});

Footer.displayName = "Footer";

export default Footer;
