import { useEffect, useRef } from "react";
import { useAppConfig } from "@/config/hooks";
import { useGlassAppearance } from "@/glass/tier";
import { useTheme } from "@/hooks/useTheme";
import {
  computeParticleCount,
  resolveSeason,
  type Season,
} from "./season";

type WinterVariant = "dot" | "crystal";
type AutumnVariant = "maple" | "ginkgo";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  depth: number; // 0.35 (far) -> 1 (near)
  opacity: number;
  rotation: number;
  rotationSpeed: number;
  swayAmp: number;
  swayFreq: number;
  swayPhase: number;
  flutterPhase: number;
  flutterSpeed: number;
  pulsePhase: number;
  pulseSpeed: number;
  colorIndex: number;
  winterVariant: WinterVariant;
  autumnVariant: AutumnVariant;
}

const SPRING_DARK = [
  { top: "#fff1f5", mid: "#fbcfe8", edge: "#f472b6" },
  { top: "#ffe4ec", mid: "#f9a8d4", edge: "#ec4899" },
  { top: "#fff5f7", mid: "#fecdd3", edge: "#fb7185" },
  { top: "#ffffff", mid: "#fce7f3", edge: "#f9a8d4" },
];

const SPRING_LIGHT = [
  { top: "#ffe4ee", mid: "#f9a8d4", edge: "#e11d74" },
  { top: "#ffd6e6", mid: "#f472b6", edge: "#db2777" },
  { top: "#ffe8ed", mid: "#fda4af", edge: "#e11d48" },
  { top: "#fff0f6", mid: "#f9a8d4", edge: "#ec4899" },
];

const SUMMER_DARK = [
  { core: "#fffbeb", glow: "rgba(253, 230, 138, 0.85)", outer: "rgba(253, 224, 71, 0)" },
  { core: "#f7fee7", glow: "rgba(190, 242, 100, 0.82)", outer: "rgba(163, 230, 53, 0)" },
  { core: "#f0fdfa", glow: "rgba(153, 246, 228, 0.78)", outer: "rgba(45, 212, 191, 0)" },
  { core: "#fefce8", glow: "rgba(254, 240, 138, 0.8)", outer: "rgba(250, 204, 21, 0)" },
];

const SUMMER_LIGHT = [
  { core: "#fffbeb", glow: "rgba(245, 158, 11, 0.42)", outer: "rgba(245, 158, 11, 0)" },
  { core: "#ecfdf5", glow: "rgba(16, 185, 129, 0.36)", outer: "rgba(16, 185, 129, 0)" },
  { core: "#f0f9ff", glow: "rgba(14, 165, 233, 0.36)", outer: "rgba(14, 165, 233, 0)" },
  { core: "#fefce8", glow: "rgba(234, 179, 8, 0.38)", outer: "rgba(234, 179, 8, 0)" },
];

const AUTUMN_MAPLE = [
  { fill: "#ef4444", highlight: "#fca5a5", vein: "rgba(127, 29, 29, 0.35)" },
  { fill: "#f97316", highlight: "#fdba74", vein: "rgba(154, 52, 18, 0.35)" },
  { fill: "#ea580c", highlight: "#fb923c", vein: "rgba(124, 45, 18, 0.35)" },
  { fill: "#e11d48", highlight: "#fda4af", vein: "rgba(136, 19, 55, 0.35)" },
];

const AUTUMN_GINKGO = [
  { fill: "#f59e0b", highlight: "#fde68a", vein: "rgba(146, 64, 14, 0.3)" },
  { fill: "#fbbf24", highlight: "#fef3c7", vein: "rgba(146, 64, 14, 0.28)" },
  { fill: "#eab308", highlight: "#fef08a", vein: "rgba(133, 77, 14, 0.3)" },
];

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function createParticle(
  season: Season,
  width: number,
  height: number,
  initial: boolean
): Particle {
  const depth = rand(0.4, 1);
  const margin = 28;
  const winterVariant: WinterVariant = Math.random() < 0.36 ? "crystal" : "dot";
  const autumnVariant: AutumnVariant = Math.random() < 0.6 ? "maple" : "ginkgo";

  let x = rand(-margin, width + margin);
  let y = initial ? rand(-margin, height + margin) : -rand(10, 48);
  let vx = 0;
  let vy = 0;
  let size = 4;
  let opacity = 0.7;

  if (season === "winter") {
    if (winterVariant === "crystal") {
      size = rand(5.5, 12.2) * (0.65 + 0.35 * depth);
      vy = rand(18, 38) * depth;
      vx = rand(-10, 14);
      opacity = rand(0.48, 0.88) * (0.6 + 0.4 * depth);
    } else {
      size = rand(1.6, 4.6) * (0.6 + 0.4 * depth);
      vy = rand(22, 54) * depth;
      vx = rand(-8, 12);
      opacity = rand(0.35, 0.86) * (0.55 + 0.45 * depth);
    }
  } else if (season === "spring") {
    size = rand(6.5, 13.5) * (0.65 + 0.35 * depth);
    vy = rand(24, 50) * depth;
    vx = rand(14, 38) * depth;
    opacity = rand(0.55, 0.9) * (0.65 + 0.35 * depth);
    if (!initial && Math.random() < 0.35) {
      x = -rand(10, 40);
      y = rand(0, height * 0.75);
    }
  } else if (season === "summer") {
    size = rand(3.2, 7.2) * (0.7 + 0.3 * depth);
    vx = rand(-14, 14);
    vy = -rand(6, 20) * depth;
    opacity = rand(0.45, 0.92);
    if (!initial) {
      y = height + rand(8, 36);
      x = rand(0, width);
    }
  } else {
    // autumn
    size = rand(8.5, 15.5) * (0.65 + 0.35 * depth);
    vy = rand(26, 56) * depth;
    vx = rand(18, 46) * depth;
    opacity = rand(0.6, 0.9) * (0.65 + 0.35 * depth);
    if (!initial && Math.random() < 0.38) {
      x = -rand(14, 46);
      y = rand(0, height * 0.7);
    }
  }

  return {
    x,
    y,
    vx,
    vy,
    size,
    depth,
    opacity,
    rotation: rand(0, Math.PI * 2),
    rotationSpeed: rand(-0.9, 0.9) * (season === "winter" ? 0.55 : 1),
    swayAmp: season === "summer" ? rand(10, 26) : rand(8, 28) * depth,
    swayFreq: rand(0.5, 1.4),
    swayPhase: rand(0, Math.PI * 2),
    flutterPhase: rand(0, Math.PI * 2),
    flutterSpeed: rand(1.1, 2.5),
    pulsePhase: rand(0, Math.PI * 2),
    pulseSpeed: rand(1.2, 2.6),
    colorIndex: Math.floor(Math.random() * 12),
    winterVariant,
    autumnVariant,
  };
}

function drawSnowDot(
  ctx: CanvasRenderingContext2D,
  p: Particle,
  isDark: boolean
) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.globalAlpha = p.opacity;

  const r = p.size;
  const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  if (isDark) {
    grad.addColorStop(0, "rgba(255, 255, 255, 0.98)");
    grad.addColorStop(0.55, "rgba(226, 240, 255, 0.65)");
    grad.addColorStop(1, "rgba(219, 234, 254, 0)");
  } else {
    grad.addColorStop(0, "rgba(255, 255, 255, 0.96)");
    grad.addColorStop(0.55, "rgba(186, 218, 255, 0.72)");
    grad.addColorStop(1, "rgba(147, 197, 253, 0)");
  }

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  if (!isDark && r > 2.4) {
    ctx.strokeStyle = "rgba(100, 148, 214, 0.25)";
    ctx.lineWidth = 0.6;
    ctx.stroke();
  }
  ctx.restore();
}

function drawSnowflakeCrystal(
  ctx: CanvasRenderingContext2D,
  p: Particle,
  isDark: boolean
) {
  const r = p.size;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rotation);
  ctx.globalAlpha = p.opacity;

  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (!isDark) {
    // Subtle cool outline in light mode so white snowflakes pop against bright walls
    ctx.shadowColor = "rgba(71, 118, 186, 0.45)";
    ctx.shadowBlur = 3;
  } else {
    ctx.shadowColor = "rgba(191, 224, 255, 0.55)";
    ctx.shadowBlur = 4;
  }

  ctx.strokeStyle = isDark
    ? "rgba(240, 248, 255, 0.94)"
    : "rgba(255, 255, 255, 0.96)";
  ctx.lineWidth = Math.max(0.85, r * 0.11);

  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((Math.PI / 3) * i);

    // Main arm
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -r);
    ctx.stroke();

    // Outer dendritic chevron
    const b1 = r * 0.62;
    const b1Len = r * 0.3;
    ctx.beginPath();
    ctx.moveTo(0, -b1);
    ctx.lineTo(-b1Len * 0.72, -(b1 + b1Len * 0.65));
    ctx.moveTo(0, -b1);
    ctx.lineTo(b1Len * 0.72, -(b1 + b1Len * 0.65));
    ctx.stroke();

    // Inner small chevron for larger flakes
    if (r >= 7.5) {
      const b2 = r * 0.36;
      const b2Len = r * 0.22;
      ctx.beginPath();
      ctx.moveTo(0, -b2);
      ctx.lineTo(-b2Len * 0.75, -(b2 + b2Len * 0.6));
      ctx.moveTo(0, -b2);
      ctx.lineTo(b2Len * 0.75, -(b2 + b2Len * 0.6));
      ctx.stroke();
    }

    ctx.restore();
  }

  // Tiny center crystal core
  ctx.fillStyle = isDark
    ? "rgba(255, 255, 255, 0.95)"
    : "rgba(224, 242, 254, 0.95)";
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(1, r * 0.13), 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawSakuraPetal(
  ctx: CanvasRenderingContext2D,
  p: Particle,
  isDark: boolean
) {
  const palette = isDark ? SPRING_DARK : SPRING_LIGHT;
  const tone = palette[p.colorIndex % palette.length];
  const s = p.size;
  const flutterScale = 0.36 + 0.64 * Math.abs(Math.cos(p.flutterPhase));

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rotation);
  ctx.scale(1, flutterScale);
  ctx.globalAlpha = p.opacity;

  // Sakura petal silhouette with iconic top cleft notch
  ctx.beginPath();
  ctx.moveTo(0, s * 0.68);
  ctx.bezierCurveTo(-s * 0.68, s * 0.32, -s * 0.78, -s * 0.42, -s * 0.24, -s * 0.72);
  ctx.lineTo(0, -s * 0.46);
  ctx.lineTo(s * 0.24, -s * 0.72);
  ctx.bezierCurveTo(s * 0.78, -s * 0.42, s * 0.68, s * 0.32, 0, s * 0.68);
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, -s * 0.72, 0, s * 0.68);
  grad.addColorStop(0, tone.top);
  grad.addColorStop(0.55, tone.mid);
  grad.addColorStop(1, tone.edge);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = isDark
    ? "rgba(255, 241, 245, 0.35)"
    : "rgba(219, 39, 119, 0.22)";
  ctx.lineWidth = 0.6;
  ctx.stroke();

  // Delicate center crease
  ctx.beginPath();
  ctx.moveTo(0, s * 0.48);
  ctx.lineTo(0, -s * 0.35);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.38)";
  ctx.lineWidth = 0.55;
  ctx.stroke();

  ctx.restore();
}

function drawSummerFirefly(
  ctx: CanvasRenderingContext2D,
  p: Particle,
  isDark: boolean
) {
  const palette = isDark ? SUMMER_DARK : SUMMER_LIGHT;
  const tone = palette[p.colorIndex % palette.length];
  const pulse = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(p.pulsePhase));
  const glowRadius = p.size * (isDark ? 2.4 : 2.1) * (0.85 + 0.25 * pulse);

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.globalAlpha = p.opacity * pulse;

  const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, glowRadius);
  grad.addColorStop(0, tone.core);
  grad.addColorStop(0.32, tone.glow);
  grad.addColorStop(1, tone.outer);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, glowRadius, 0, Math.PI * 2);
  ctx.fill();

  // Crisp luminous core
  ctx.fillStyle = tone.core;
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(1.2, p.size * 0.26), 0, Math.PI * 2);
  ctx.fill();

  if (!isDark) {
    ctx.strokeStyle = tone.glow;
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.arc(0, 0, p.size * 0.95, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

function drawAutumnLeaf(
  ctx: CanvasRenderingContext2D,
  p: Particle
) {
  const s = p.size;
  const flutterScale = 0.38 + 0.62 * Math.abs(Math.cos(p.flutterPhase));

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rotation);
  ctx.scale(1, flutterScale);
  ctx.globalAlpha = p.opacity;

  if (p.autumnVariant === "ginkgo") {
    const tone = AUTUMN_GINKGO[p.colorIndex % AUTUMN_GINKGO.length];
    ctx.beginPath();
    ctx.moveTo(0, s * 0.56);
    ctx.quadraticCurveTo(-s * 0.85, s * 0.12, -s * 0.64, -s * 0.45);
    ctx.quadraticCurveTo(-s * 0.32, -s * 0.72, -s * 0.06, -s * 0.44);
    ctx.lineTo(0, -s * 0.22);
    ctx.lineTo(s * 0.06, -s * 0.44);
    ctx.quadraticCurveTo(s * 0.32, -s * 0.72, s * 0.64, -s * 0.45);
    ctx.quadraticCurveTo(s * 0.85, s * 0.12, 0, s * 0.56);
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, -s * 0.65, 0, s * 0.56);
    grad.addColorStop(0, tone.highlight);
    grad.addColorStop(1, tone.fill);
    ctx.fillStyle = grad;
    ctx.fill();

    // Stem
    ctx.beginPath();
    ctx.moveTo(0, s * 0.52);
    ctx.lineTo(0, s * 0.85);
    ctx.strokeStyle = tone.vein;
    ctx.lineWidth = 0.9;
    ctx.stroke();
  } else {
    const tone = AUTUMN_MAPLE[p.colorIndex % AUTUMN_MAPLE.length];
    ctx.beginPath();
    ctx.moveTo(0, s * 0.52);
    ctx.lineTo(-s * 0.32, s * 0.46);
    ctx.lineTo(-s * 0.24, s * 0.24);
    ctx.lineTo(-s * 0.78, s * 0.08);
    ctx.lineTo(-s * 0.56, -s * 0.14);
    ctx.lineTo(-s * 0.66, -s * 0.42);
    ctx.lineTo(-s * 0.26, -s * 0.32);
    ctx.lineTo(0, -s * 0.82);
    ctx.lineTo(s * 0.26, -s * 0.32);
    ctx.lineTo(s * 0.66, -s * 0.42);
    ctx.lineTo(s * 0.56, -s * 0.14);
    ctx.lineTo(s * 0.78, s * 0.08);
    ctx.lineTo(s * 0.24, s * 0.24);
    ctx.lineTo(s * 0.32, s * 0.46);
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, -s * 0.82, 0, s * 0.52);
    grad.addColorStop(0, tone.highlight);
    grad.addColorStop(0.65, tone.fill);
    grad.addColorStop(1, tone.fill);
    ctx.fillStyle = grad;
    ctx.fill();

    // Central vein & stem
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.56);
    ctx.lineTo(0, s * 0.84);
    ctx.strokeStyle = tone.vein;
    ctx.lineWidth = 0.85;
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Full-viewport seasonal particle ambient canvas.
 * Automatically picks particles for the active season (winter snow + crystal snowflakes,
 * spring sakura petals, summer glowing fireflies, autumn maple & ginkgo leaves) and
 * pauses cleanly when motion is off, the tab is hidden, or disabled by admin/visitor.
 */
export function SeasonalParticles() {
  const config = useAppConfig();
  const { particles: localParticlesEnabled, motion } = useGlassAppearance();
  const { appearance } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const enabled = config.enableParticles && localParticlesEnabled && motion;
  const season = resolveSeason(config.particleSeason);
  const density = config.particleDensity;
  const isDark = appearance === "dark";

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();

    let targetCount = computeParticleCount(season, density, width, height);
    const particles: Particle[] = Array.from({ length: targetCount }, () =>
      createParticle(season, width, height, true)
    );

    const onResize = () => {
      const prevWidth = width || 1;
      const prevHeight = height || 1;
      resizeCanvas();
      const sx = width / prevWidth;
      const sy = height / prevHeight;
      for (const p of particles) {
        p.x *= sx;
        p.y *= sy;
      }
      targetCount = computeParticleCount(season, density, width, height);
      while (particles.length < targetCount) {
        particles.push(createParticle(season, width, height, true));
      }
      if (particles.length > targetCount) {
        particles.length = targetCount;
      }
    };

    window.addEventListener("resize", onResize, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const tick = (now: number) => {
      rafId = 0;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      ctx.clearRect(0, 0, width, height);

      const margin = 44;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        const sway =
          Math.sin(elapsed * p.swayFreq + p.swayPhase) * p.swayAmp;
        p.x += (p.vx + sway) * dt;
        p.y += p.vy * dt;
        p.rotation += p.rotationSpeed * dt;
        p.flutterPhase += p.flutterSpeed * dt;
        p.pulsePhase += p.pulseSpeed * dt;

        if (season === "summer") {
          p.y += Math.cos(elapsed * 0.7 + p.swayPhase) * 6 * dt;
          if (p.y < -margin) {
            particles[i] = createParticle(season, width, height, false);
          } else if (p.x < -margin) {
            p.x = width + margin * 0.5;
          } else if (p.x > width + margin) {
            p.x = -margin * 0.5;
          }
        } else {
          if (p.y > height + margin || p.x > width + margin * 1.5 || p.x < -margin * 1.5) {
            particles[i] = createParticle(season, width, height, false);
          }
        }

        const current = particles[i];
        if (season === "winter") {
          if (current.winterVariant === "crystal") {
            drawSnowflakeCrystal(ctx, current, isDark);
          } else {
            drawSnowDot(ctx, current, isDark);
          }
        } else if (season === "spring") {
          drawSakuraPetal(ctx, current, isDark);
        } else if (season === "summer") {
          drawSummerFirefly(ctx, current, isDark);
        } else {
          drawAutumnLeaf(ctx, current);
        }
      }

      if (!document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const start = () => {
      if (!rafId && !document.hidden) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        start();
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    start();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [enabled, season, density, isDark]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      className="particles-canvas"
      data-season={season}
      aria-hidden="true"
    />
  );
}
