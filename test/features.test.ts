import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  backgroundSources,
  canRefreshBackground,
  parseBackgroundAlignment,
  pickThemedUrl,
  shouldWaitForInitialBackground,
} from "../src/features/background/sources.ts";
import {
  getBackgroundControlSnapshot,
  markBackgroundInitialReady,
  resetBackgroundControl,
} from "../src/features/background/control.ts";
import {
  buildHitokotoUrl,
  formatHitokotoCopyText,
  formatHitokotoSource,
  parseHitokotoCategories,
  resolveHitokotoEndpoint,
} from "../src/features/hitokoto/helpers.ts";
import {
  computeParticleCount,
  detectSeason,
  resolveSeason,
  SEASON_META,
} from "../src/features/particles/season.ts";
import {
  BUBBLE_GREETINGS,
  nextGreeting,
  pickRandomGreeting,
} from "../src/components/sections/StatsBar/greeting.ts";
import {
  computeInitialVisibleCount,
  computeNextVisibleCount,
} from "../src/hooks/useLazyLoad.ts";
import {
  bestTier,
  isJanky,
  resolveTier,
  supportsDesktopChromium,
} from "../src/glass/tier.ts";
import {
  formatFontFamilyList,
  parseGoogleFontInput,
  resolveFontPlan,
  resolveMirrorOrigins,
  sanitizeStylesheetUrl,
} from "../src/features/fonts/catalog.ts";

test("pickThemedUrl splits light|dark URLs and handles single URLs", () => {
  assert.equal(pickThemedUrl("https://a.test/day.jpg|https://a.test/night.jpg", "light"), "https://a.test/day.jpg");
  assert.equal(pickThemedUrl("https://a.test/day.jpg|https://a.test/night.jpg", "dark"), "https://a.test/night.jpg");
  assert.equal(pickThemedUrl("https://a.test/only.jpg", "dark"), "https://a.test/only.jpg");
  assert.equal(pickThemedUrl("   ", "light"), "");
});

test("backgroundSources orders API candidate before static image fallback", () => {
  const base = {
    mode: "api" as const,
    apiUrl: "https://img.example.com/random",
    apiUrlMobile: "",
    refresh: "visit" as const,
    intervalMinutes: 30,
    cacheBust: true,
    imageUrl: "/assets/Moonlit-Scenery.webp",
    imageUrlMobile: "",
    appearance: "dark" as const,
    isMobile: false,
  };

  const sources = backgroundSources(base, 1_700_000_000_000, 42, null, "https://panel.test");
  assert.equal(sources.length, 2);
  assert.equal(sources[0].kind, "api");
  assert.equal(sources[0].src, "https://img.example.com/random?_=42");
  assert.equal(sources[1].kind, "image");
  assert.equal(sources[1].src, "/assets/Moonlit-Scenery.webp");
});

test("backgroundSources supports interval, daily and manual cache-busted reload fallback", () => {
  const base = {
    mode: "api" as const,
    apiUrl: "https://img.example.com/pic?tag=wall",
    apiUrlMobile: "https://img.example.com/mobile",
    refresh: "interval" as const,
    intervalMinutes: 15,
    cacheBust: false,
    imageUrl: "",
    imageUrlMobile: "",
    appearance: "light" as const,
    isMobile: true,
  };

  const normal = backgroundSources(base, 15 * 60_000 * 10, 1, null, "https://panel.test");
  assert.equal(normal.length, 1);
  assert.equal(normal[0].src, "https://img.example.com/mobile");

  const reloaded = backgroundSources(base, 15 * 60_000 * 10, 1, "tok-1", "https://panel.test");
  assert.equal(reloaded.length, 2);
  assert.equal(reloaded[0].src, "https://img.example.com/mobile?_=tok-1");
  assert.equal(reloaded[1].src, "https://img.example.com/mobile");

  const gradientOnly = backgroundSources({ ...base, mode: "gradient" }, Date.now(), 1, null);
  assert.equal(gradientOnly.length, 0);
});

test("canRefreshBackground & parseBackgroundAlignment handle edge inputs", () => {
  assert.equal(
    canRefreshBackground({
      mode: "api",
      apiUrl: "https://example.com/random",
      apiUrlMobile: "",
      appearance: "dark",
      isMobile: false,
    }),
    true
  );
  assert.equal(
    canRefreshBackground({
      mode: "image",
      apiUrl: "https://example.com/random",
      apiUrlMobile: "",
      appearance: "dark",
      isMobile: false,
    }),
    false
  );
  assert.deepEqual(parseBackgroundAlignment("contain, bottom"), {
    objectFit: "contain",
    objectPosition: "bottom",
  });
  assert.deepEqual(parseBackgroundAlignment("invalid, nowhere"), {
    objectFit: "cover",
    objectPosition: "center",
  });
});

test("shouldWaitForInitialBackground gates API and static image modes, skips gradient and video", () => {
  const apiSources = backgroundSources(
    {
      mode: "api",
      apiUrl: "https://img.example.com/random",
      apiUrlMobile: "",
      refresh: "visit",
      intervalMinutes: 30,
      cacheBust: true,
      imageUrl: "/assets/Moonlit-Scenery.webp",
      imageUrlMobile: "",
      appearance: "dark",
      isMobile: false,
    },
    1_700_000_000_000,
    1,
    null,
    "https://panel.test"
  );
  const imageSources = backgroundSources(
    {
      mode: "image",
      apiUrl: "",
      apiUrlMobile: "",
      refresh: "visit",
      intervalMinutes: 30,
      cacheBust: true,
      imageUrl: "/assets/Moonlit-Scenery.webp",
      imageUrlMobile: "",
      appearance: "dark",
      isMobile: false,
    },
    1_700_000_000_000,
    1,
    null,
    "https://panel.test"
  );
  const gradientSources = backgroundSources(
    {
      mode: "gradient",
      apiUrl: "https://img.example.com/random",
      apiUrlMobile: "",
      refresh: "visit",
      intervalMinutes: 30,
      cacheBust: true,
      imageUrl: "/assets/Moonlit-Scenery.webp",
      imageUrlMobile: "",
      appearance: "dark",
      isMobile: false,
    },
    1_700_000_000_000,
    1,
    null,
    "https://panel.test"
  );

  assert.equal(shouldWaitForInitialBackground("", apiSources), true);
  assert.equal(shouldWaitForInitialBackground("", imageSources), true);
  assert.equal(shouldWaitForInitialBackground("", gradientSources), false);
  assert.equal(
    shouldWaitForInitialBackground("/assets/bg.mp4", apiSources),
    false
  );

  // Verify initial readiness control helper latches once ready and resets cleanly
  resetBackgroundControl();
  assert.equal(getBackgroundControlSnapshot().initialReady, false);
  markBackgroundInitialReady();
  assert.equal(getBackgroundControlSnapshot().initialReady, true);
  markBackgroundInitialReady();
  assert.equal(getBackgroundControlSnapshot().initialReady, true);
  resetBackgroundControl();
  assert.equal(getBackgroundControlSnapshot().initialReady, false);
});

test("Hitokoto helpers build URLs, filter categories and format quotes", () => {
  assert.deepEqual(parseHitokotoCategories("d, a, z, i, a"), ["a", "d", "i"]);
  assert.equal(resolveHitokotoEndpoint("cn", ""), "https://v1.hitokoto.cn/");
  assert.equal(
    resolveHitokotoEndpoint("international", ""),
    "https://international.v1.hitokoto.cn/"
  );
  assert.equal(resolveHitokotoEndpoint("custom", "javascript:alert(1)"), null);
  assert.equal(
    resolveHitokotoEndpoint("custom", "https://hito.example.net/"),
    "https://hito.example.net/"
  );

  const built = buildHitokotoUrl({
    line: "cn",
    customEndpoint: "",
    categories: "k,d",
    maxLength: 28,
  });
  assert.equal(
    built,
    "https://v1.hitokoto.cn/?c=d&c=k&encode=json&max_length=28"
  );

  assert.equal(
    formatHitokotoSource({ who: "苏轼", from: "赤壁赋" }),
    "苏轼「赤壁赋」"
  );
  assert.equal(
    formatHitokotoCopyText({ uuid: "1", text: "清风徐来", who: null, from: "赤壁赋" }),
    "清风徐来 —— 「赤壁赋」"
  );
});

test("Liquid Glass tier detection and jank downgrade", () => {
  const fullCap = {
    backdrop: true,
    refraction: true,
    reducedTransparency: false,
    reducedMotion: false,
  };
  const stdCap = { ...fullCap, refraction: false };
  const noBackdrop = { ...stdCap, backdrop: false };

  assert.equal(bestTier(fullCap), "full");
  assert.equal(bestTier(stdCap), "standard");
  assert.equal(bestTier(noBackdrop), "simple");

  assert.equal(resolveTier("auto", fullCap, "standard"), "standard");
  assert.equal(resolveTier("full", fullCap, "standard"), "full");
  assert.equal(resolveTier("full", stdCap, "full"), "standard");
  assert.equal(resolveTier("auto", { ...fullCap, reducedTransparency: true }), "simple");

  assert.equal(
    supportsDesktopChromium(
      undefined,
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36"
    ),
    true
  );
  assert.equal(
    supportsDesktopChromium(
      undefined,
      "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131.0.0.0 Mobile Safari/537.36"
    ),
    false
  );
  assert.equal(isJanky(Array.from({ length: 90 }, () => 60)), true);
  assert.equal(isJanky(Array.from({ length: 90 }, () => 16)), false);
});

test("Seasonal particle helpers detect all 4 seasons and scale density safely", () => {
  const expectedByMonth = [
    "winter", // Jan
    "winter", // Feb
    "spring", // Mar
    "spring", // Apr
    "spring", // May
    "summer", // Jun
    "summer", // Jul
    "summer", // Aug
    "autumn", // Sep
    "autumn", // Oct
    "autumn", // Nov
    "winter", // Dec
  ] as const;

  for (let m = 0; m < 12; m++) {
    assert.equal(detectSeason(new Date(2026, m, 15)), expectedByMonth[m]);
  }

  const decDate = new Date(2026, 11, 6);
  assert.equal(resolveSeason("auto", decDate), "winter");
  assert.equal(resolveSeason("spring", decDate), "spring");
  assert.equal(resolveSeason("unknown", decDate), "winter");
  assert.equal(SEASON_META.winter.effectName, "飘雪与雪花");
  assert.equal(SEASON_META.spring.effectName, "樱花花瓣");

  const low = computeParticleCount("winter", "low", 1440, 900);
  const medium = computeParticleCount("winter", "medium", 1440, 900);
  const high = computeParticleCount("winter", "high", 1440, 900);
  const mobile = computeParticleCount("winter", "medium", 390, 844);
  assert.ok(low < medium && medium < high);
  assert.ok(mobile >= 10 && mobile < medium);
});

test("StatsBar bubble greeting randomly picks zh/en/ja Hello and cycles cleanly", () => {
  assert.deepEqual(
    BUBBLE_GREETINGS.map((g) => g.text),
    ["你好！", "Hello!", "こんにちは！"]
  );

  assert.equal(pickRandomGreeting(() => 0.0).text, "你好！");
  assert.equal(pickRandomGreeting(() => 0.4).text, "Hello!");
  assert.equal(pickRandomGreeting(() => 0.9).text, "こんにちは！");
  assert.equal(pickRandomGreeting(() => Number.NaN).text, "你好！");

  const zh = BUBBLE_GREETINGS[0];
  const en = nextGreeting(zh);
  const ja = nextGreeting(en);
  assert.equal(en.text, "Hello!");
  assert.equal(ja.text, "こんにちは！");
  assert.equal(nextGreeting(ja).text, "你好！");
});

test("komari-theme.json exposes seasonal particles (default on) and bubble stats bar style", () => {
  const manifestPath = path.resolve(import.meta.dirname, "../komari-theme.json");
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
  const entries = manifest.configuration.data as Array<{
    key?: string;
    default?: unknown;
    options?: string;
  }>;

  const enableParticles = entries.find((item) => item.key === "enableParticles");
  const particleSeason = entries.find((item) => item.key === "particleSeason");
  const statsStyle = entries.find((item) => item.key === "selectedStatsBarStyle");

  assert.equal(enableParticles?.default, true);
  assert.equal(particleSeason?.default, "auto");
  assert.equal(particleSeason?.options, "auto,spring,summer,autumn,winter");
  assert.equal(statsStyle?.options, "bento,bubble");

  const fontPreset = entries.find((item) => item.key === "fontPreset");
  const fontMirror = entries.find((item) => item.key === "fontMirror");
  const customGoogleFont = entries.find((item) => item.key === "customGoogleFont");
  assert.equal(fontPreset?.default, "jakarta-noto");
  assert.equal(fontMirror?.default, "auto");
  assert.ok(customGoogleFont);

  assert.equal(
    manifest.url,
    "https://github.com/ricecakey06/komari-theme-purcarte-rice"
  );
  const footerSource = fs.readFileSync(
    path.resolve(import.meta.dirname, "../src/components/sections/Footer.tsx"),
    "utf-8"
  );
  assert.ok(
    footerSource.includes(
      "https://github.com/ricecakey06/komari-theme-purcarte-rice"
    )
  );
});

test("Font catalog resolves China mirror chain, Google Fonts URLs, and safe custom CSS", () => {
  // Auto mirror prioritizes China mirrors before official Google Fonts, and hoists cached winner
  const autoOrigins = resolveMirrorOrigins("auto");
  assert.equal(autoOrigins[0], "https://fonts.loli.net");
  assert.equal(autoOrigins.at(-1), "https://fonts.googleapis.com");

  const cachedOrigins = resolveMirrorOrigins("auto", "", "https://fonts.geekzu.org");
  assert.equal(cachedOrigins[0], "https://fonts.geekzu.org");

  const customOrigins = resolveMirrorOrigins("custom", "https://my-proxy.example.com/path");
  assert.equal(customOrigins[0], "https://my-proxy.example.com");

  // Parsing bare Google Font name emits weighted primary + weightless fallback (avoids 400 on single-weight fonts)
  const bareParsed = parseGoogleFontInput("Ma Shan Zheng");
  assert.deepEqual(bareParsed.familyNames, ["Ma Shan Zheng"]);
  assert.equal(bareParsed.queryPaths.length, 2);
  assert.equal(
    bareParsed.queryPaths[0],
    "/css2?family=Ma+Shan+Zheng:wght@400;500;600;700&display=swap"
  );
  assert.equal(bareParsed.queryPaths[1], "/css2?family=Ma+Shan+Zheng&display=swap");

  // Pasted official Google Fonts URL gets extracted and rewritten onto China mirrors
  const pasted = parseGoogleFontInput(
    "https://fonts.googleapis.com/css2?family=Outfit:wght@400;700&family=Noto+Sans+SC:wght@400;700&display=swap"
  );
  assert.deepEqual(pasted.familyNames, ["Outfit", "Noto Sans SC"]);
  assert.equal(pasted.queryPaths.length, 1);

  const customPlan = resolveFontPlan({
    preset: "custom",
    mirror: "loli",
    customGoogleFont: "https://fonts.googleapis.com/css2?family=Outfit:wght@400;700&display=swap",
    customFontCssUrl: "https://fontsapi.zeoseven.com/292/main/result.css",
    customFontFamily: "LXGW WenKai",
  });
  assert.equal(customPlan.stylesheetGroups.length, 2);
  assert.equal(
    customPlan.stylesheetGroups[0][0],
    "https://fontsapi.zeoseven.com/292/main/result.css"
  );
  assert.ok(customPlan.stylesheetGroups[1][0].startsWith("https://fonts.loli.net/css2?"));
  assert.ok(customPlan.fontFamily.startsWith('"LXGW WenKai", "Outfit",'));

  // LXGW WenKai preset uses fast China mirror chain first and keeps ZeoSeven as fallback
  const wenkaiPlan = resolveFontPlan({ preset: "lxgw-wenkai", mirror: "auto" });
  assert.ok(
    wenkaiPlan.stylesheetGroups[0][0].startsWith(
      "https://fonts.loli.net/css2?family=LXGW+WenKai+TC"
    )
  );
  assert.equal(
    wenkaiPlan.stylesheetGroups[0].at(-1),
    "https://fontsapi.zeoseven.com/292/main/result.css"
  );

  // System preset loads zero external stylesheets
  const sysPlan = resolveFontPlan({ preset: "system", mirror: "auto" });
  assert.equal(sysPlan.stylesheetGroups.length, 0);

  // Security sanitization
  assert.equal(sanitizeStylesheetUrl("javascript:alert(1)"), null);
  assert.equal(sanitizeStylesheetUrl("/assets/local-font.css"), "/assets/local-font.css");
  assert.ok(!formatFontFamilyList(['Bad};body{color:red']).includes("}"));
});

test("Lazy load helpers compute progressive batches and keep heavy chunks out of entry/home", () => {
  assert.equal(computeInitialVisibleCount(5, 16), 5);
  assert.equal(computeInitialVisibleCount(48, 16), 16);
  assert.equal(computeInitialVisibleCount(0, 16), 0);

  assert.equal(computeNextVisibleCount(16, 48, 12), 28);
  assert.equal(computeNextVisibleCount(40, 48, 12), 48);
  assert.equal(computeNextVisibleCount(48, 48, 12), 48);

  // Guard against regressions that statically pull charts or admin settings into Home / entry
  const readSrc = (rel: string) =>
    fs.readFileSync(path.resolve(import.meta.dirname, "..", rel), "utf-8");

  const mainSrc = readSrc("src/main.tsx");
  const displaySrc = readSrc("src/components/sections/NodeDisplay.tsx");
  const tableSrc = readSrc("src/components/sections/NodeTable.tsx");

  assert.ok(!mainSrc.includes('from "./components/settings/SettingsPanel"'));
  assert.ok(!mainSrc.includes('from "@/components/ui/sonner"'));
  assert.ok(!displaySrc.includes('from "@/pages/instance/PingChart"'));
  assert.ok(!tableSrc.includes('from "@/pages/instance/PingChart"'));
});
