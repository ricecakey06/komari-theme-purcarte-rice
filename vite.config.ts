import path from "path";
import fs from "fs";
import type { Plugin } from "vite";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

function createMockServerPlugin(): Plugin {
  let savedThemeSettings: Record<string, unknown> = {
    enableLiquidGlass: true,
    enableParticles: true,
    particleSeason: "auto",
    particleDensity: "medium",
    fontPreset: "jakarta-noto",
    fontMirror: "auto",
    enableAmbientDock: true,
    enableDetailGauges: true,
    primaryNodeName: "新加坡主节点",
    selectedStatsBarStyle: "bento",
    backgroundMode: "image",
    backgroundImage: "/assets/Moonlit-Scenery.webp",
    backgroundApiUrl: "/mock/random-bg",
    backgroundApiRefresh: "visit",
    backgroundApiIntervalMinutes: 30,
    backgroundApiCacheBust: true,
    backgroundDim: 22,
    backgroundBlur: 0,
    enableHitokoto: true,
    hitokotoLine: "cn",
    hitokotoCategories: "d,i,k",
    hitokotoMaxLength: 30,
    selectedHeaderStyle: "levitation",
    selectedFooterStyle: "followContent",
  };

  const mockNodes = [
    {
      uuid: "sg-primary-01",
      name: "新加坡主节点",
      cpu_name: "AMD EPYC 7763 64-Core Processor",
      virtualization: "KVM",
      arch: "amd64",
      cpu_cores: 4,
      os: "Debian GNU/Linux 12 (bookworm)",
      kernel_version: "6.1.0-26-amd64",
      gpu_name: "",
      region: "🇸🇬",
      mem_total: 8 * 1024 ** 3,
      swap_total: 2 * 1024 ** 3,
      disk_total: 120 * 1024 ** 3,
      weight: 1,
      price: 12,
      billing_cycle: 30,
      currency: "$",
      expired_at: "2027-06-01T00:00:00Z",
      auto_renewal: true,
      group: "亚太",
      tags: "主节点;CN2 GIA;液态玻璃",
      public_remark: "",
      hidden: false,
      traffic_limit: 2048 * 1024 ** 3,
      traffic_limit_type: "sum",
      created_at: "2026-01-01T00:00:00Z",
      updated_at: "2026-12-06T00:00:00Z",
    },
    {
      uuid: "jp-tokyo-02",
      name: "东京边缘节点",
      cpu_name: "Intel Xeon Platinum 8358",
      virtualization: "KVM",
      arch: "amd64",
      cpu_cores: 2,
      os: "Ubuntu 24.04.1 LTS",
      kernel_version: "6.8.0-49-generic",
      gpu_name: "",
      region: "🇯🇵",
      mem_total: 4 * 1024 ** 3,
      swap_total: 1 * 1024 ** 3,
      disk_total: 60 * 1024 ** 3,
      weight: 2,
      price: 6,
      billing_cycle: 30,
      currency: "$",
      expired_at: "2027-03-15T00:00:00Z",
      auto_renewal: false,
      group: "亚太",
      tags: "IIJ;直连",
      public_remark: "",
      hidden: false,
      traffic_limit: 1024 * 1024 ** 3,
      traffic_limit_type: "sum",
      created_at: "2026-01-10T00:00:00Z",
      updated_at: "2026-12-06T00:00:00Z",
    },
    {
      uuid: "hk-bgp-03",
      name: "香港 BGP 节点",
      cpu_name: "AMD EPYC 9654",
      virtualization: "KVM",
      arch: "amd64",
      cpu_cores: 2,
      os: "Arch Linux",
      kernel_version: "6.11.6-arch1-1",
      gpu_name: "",
      region: "🇭🇰",
      mem_total: 2 * 1024 ** 3,
      swap_total: 512 * 1024 ** 2,
      disk_total: 40 * 1024 ** 3,
      weight: 3,
      price: 8,
      billing_cycle: 30,
      currency: "$",
      expired_at: "2027-01-20T00:00:00Z",
      auto_renewal: true,
      group: "亚太",
      tags: "CMI;低延迟",
      public_remark: "",
      hidden: false,
      traffic_limit: 500 * 1024 ** 3,
      traffic_limit_type: "sum",
      created_at: "2026-02-01T00:00:00Z",
      updated_at: "2026-12-06T00:00:00Z",
    },
    {
      uuid: "de-fra-04",
      name: "法兰克福节点",
      cpu_name: "AMD Ryzen 9 7950X",
      virtualization: "KVM",
      arch: "amd64",
      cpu_cores: 4,
      os: "Alpine Linux v3.20",
      kernel_version: "6.6.58-0-virt",
      gpu_name: "",
      region: "🇩🇪",
      mem_total: 4 * 1024 ** 3,
      swap_total: 0,
      disk_total: 80 * 1024 ** 3,
      weight: 4,
      price: 5,
      billing_cycle: 30,
      currency: "€",
      expired_at: "2027-08-01T00:00:00Z",
      auto_renewal: true,
      group: "欧美",
      tags: "9929;大盘鸡",
      public_remark: "",
      hidden: false,
      traffic_limit: 4096 * 1024 ** 3,
      traffic_limit_type: "sum",
      created_at: "2026-03-01T00:00:00Z",
      updated_at: "2026-12-06T00:00:00Z",
    },
    {
      uuid: "us-lax-05",
      name: "洛杉矶备用节点",
      cpu_name: "Intel Xeon E5-2696 v4",
      virtualization: "KVM",
      arch: "amd64",
      cpu_cores: 2,
      os: "Debian GNU/Linux 12",
      kernel_version: "6.1.0-25-amd64",
      gpu_name: "",
      region: "🇺🇸",
      mem_total: 2 * 1024 ** 3,
      swap_total: 1 * 1024 ** 3,
      disk_total: 40 * 1024 ** 3,
      weight: 5,
      price: 3,
      billing_cycle: 30,
      currency: "$",
      expired_at: "2026-12-28T00:00:00Z",
      auto_renewal: false,
      group: "欧美",
      tags: "维护中",
      public_remark: "",
      hidden: false,
      traffic_limit: 1000 * 1024 ** 3,
      traffic_limit_type: "sum",
      created_at: "2026-04-01T00:00:00Z",
      updated_at: "2026-12-05T14:02:10Z",
    },
  ];

  const gradients = [
    ["#0f172a", "#1d4ed8", "#7c3aed", "#0d9488"],
    ["#1e1b4b", "#db2777", "#6366f1", "#0284c7"],
    ["#064e3b", "#059669", "#2563eb", "#4f46e5"],
    ["#312e81", "#ea580c", "#9333ea", "#0ea5e9"],
  ];

  return {
    name: "komari-dev-mock",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const rawUrl = req.url || "/";
        const url = new URL(rawUrl, "http://127.0.0.1");

        const sendJson = (payload: unknown) => {
          res.statusCode = 200;
          res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.end(JSON.stringify(payload));
        };

        if (url.pathname === "/mock/random-bg") {
          const seedStr = url.searchParams.get("_") || String(Date.now());
          let hash = 0;
          for (let i = 0; i < seedStr.length; i++) {
            hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
          }
          const [bg, c1, c2, c3] = gradients[hash % gradients.length];
          const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
            <defs>
              <radialGradient id="g1" cx="20%" cy="22%" r="60%"><stop offset="0%" stop-color="${c1}" stop-opacity="0.85"/><stop offset="100%" stop-color="${bg}" stop-opacity="0"/></radialGradient>
              <radialGradient id="g2" cx="82%" cy="18%" r="55%"><stop offset="0%" stop-color="${c2}" stop-opacity="0.82"/><stop offset="100%" stop-color="${bg}" stop-opacity="0"/></radialGradient>
              <radialGradient id="g3" cx="68%" cy="84%" r="62%"><stop offset="0%" stop-color="${c3}" stop-opacity="0.78"/><stop offset="100%" stop-color="${bg}" stop-opacity="0"/></radialGradient>
            </defs>
            <rect width="1600" height="900" fill="${bg}"/>
            <rect width="1600" height="900" fill="url(#g1)"/>
            <rect width="1600" height="900" fill="url(#g2)"/>
            <rect width="1600" height="900" fill="url(#g3)"/>
          </svg>`;
          res.statusCode = 200;
          res.setHeader("Content-Type", "image/svg+xml; charset=utf-8");
          res.setHeader("Cache-Control", "no-store");
          res.end(svg);
          return;
        }

        if (
          url.pathname.startsWith("/themes/") &&
          url.pathname.endsWith("/komari-theme.json")
        ) {
          const file = path.resolve(__dirname, "komari-theme.json");
          res.statusCode = 200;
          res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.end(fs.readFileSync(file, "utf-8"));
          return;
        }

        if (url.pathname === "/api/public") {
          sendJson({
            status: "success",
            message: "",
            data: {
              allow_cors: true,
              custom_body: "",
              custom_head: "",
              description: "Purcarte-Rice Komari Theme Preview",
              disable_password_login: false,
              oauth_enable: false,
              oauth_provider: null,
              ping_record_preserve_time: 72,
              private_site: false,
              record_enabled: true,
              record_preserve_time: 168,
              sitename: "Purcarte-Rice",
              theme: "Purcarte-Rice",
              theme_settings: savedThemeSettings,
            },
          });
          return;
        }

        if (url.pathname === "/api/me") {
          sendJson({ logged_in: true, username: "admin" });
          return;
        }

        if (url.pathname === "/api/version") {
          sendJson({
            status: "success",
            message: "",
            data: { version: "1.0.9", hash: "mock" },
          });
          return;
        }

        if (url.pathname === "/api/nodes") {
          sendJson({ status: "success", message: "", data: mockNodes });
          return;
        }

        if (url.pathname === "/api/admin/theme/settings" && req.method === "POST") {
          let body = "";
          req.on("data", (chunk) => {
            body += String(chunk);
          });
          req.on("end", () => {
            try {
              const parsed = JSON.parse(body || "{}");
              savedThemeSettings = { ...savedThemeSettings, ...parsed };
              sendJson({ status: "success", message: "saved", data: savedThemeSettings });
            } catch {
              res.statusCode = 400;
              sendJson({ status: "error", message: "invalid json", data: null });
            }
          });
          return;
        }

        if (url.pathname.startsWith("/api/recent/")) {
          const now = Date.now();
          const points = Array.from({ length: 24 }, (_, idx) => ({
            cpu: { usage: 28 + Math.sin(idx / 3) * 14 },
            ram: { total: 8 * 1024 ** 3, used: Math.round(4.6 * 1024 ** 3) },
            swap: { total: 2 * 1024 ** 3, used: Math.round(0.25 * 1024 ** 3) },
            disk: { total: 120 * 1024 ** 3, used: Math.round(42 * 1024 ** 3) },
            network: {
              up: 1_800_000 + idx * 40_000,
              down: 8_400_000 + Math.cos(idx / 2) * 1_500_000,
              totalUp: 312 * 1024 ** 3,
              totalDown: 620 * 1024 ** 3,
            },
            load: { load1: 0.48, load5: 0.56, load15: 0.61 },
            uptime: 1_245_600 + idx * 10,
            process: 132,
            connections: { tcp: 86, udp: 18 },
            message: "",
            updated_at: new Date(now - (23 - idx) * 60_000).toISOString(),
          }));
          sendJson({ status: "success", message: "", data: points });
          return;
        }

        if (url.pathname === "/api/records/load") {
          const now = Date.now();
          const records = Array.from({ length: 48 }, (_, idx) => ({
            client: url.searchParams.get("uuid") || "sg-primary-01",
            time: new Date(now - (47 - idx) * 120_000).toISOString(),
            cpu: Number((32 + Math.sin(idx / 4) * 16).toFixed(2)),
            gpu: 0,
            ram: Math.round((4.5 + Math.cos(idx / 6) * 0.4) * 1024 ** 3),
            ram_total: 8 * 1024 ** 3,
            swap: Math.round(0.2 * 1024 ** 3),
            swap_total: 2 * 1024 ** 3,
            load: Number((0.52 + Math.sin(idx / 5) * 0.18).toFixed(2)),
            temp: 44,
            disk: Math.round(42 * 1024 ** 3),
            disk_total: 120 * 1024 ** 3,
            net_in: Math.round(6_400_000 + Math.sin(idx / 3) * 2_200_000),
            net_out: Math.round(2_100_000 + Math.cos(idx / 3) * 700_000),
            net_total_up: 312 * 1024 ** 3,
            net_total_down: 620 * 1024 ** 3,
            process: 132,
            connections: 84,
            connections_udp: 19,
          }));
          sendJson({
            status: "success",
            message: "",
            data: { count: records.length, records },
          });
          return;
        }

        if (url.pathname === "/api/records/ping") {
          const now = Date.now();
          const tasks = [
            { id: 1, interval: 60, name: "广州电信 CT", loss: 0.2 },
            { id: 2, interval: 60, name: "上海联通 CU", loss: 0.0 },
            { id: 3, interval: 60, name: "北京移动 CM", loss: 0.5 },
          ];
          const records: { task_id: number; time: string; value: number }[] = [];
          for (let i = 0; i < 36; i++) {
            const ts = new Date(now - (35 - i) * 100_000).toISOString();
            records.push(
              { task_id: 1, time: ts, value: Math.round(38 + Math.sin(i / 3) * 4) },
              { task_id: 2, time: ts, value: Math.round(46 + Math.cos(i / 4) * 5) },
              { task_id: 3, time: ts, value: Math.round(54 + Math.sin(i / 2) * 7) }
            );
          }
          sendJson({
            status: "success",
            message: "",
            data: { count: records.length, records, tasks },
          });
          return;
        }

        next();
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd());
  const isMock = mode === "mock";

  return {
    plugins: [
      react(),
      tailwindcss(),
      ...(isMock ? [createMockServerPlugin()] : []),
      {
        name: "exclude-examples",
        apply: "build",
        writeBundle(options) {
          if (options.dir) {
            const examplesDir = path.resolve(options.dir, "examples");
            if (fs.existsSync(examplesDir)) {
              fs.rmSync(examplesDir, { recursive: true, force: true });
            }
          }
        },
      },
    ],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    build: {
      assetsDir: "assets",
      outDir: "dist",
      rollupOptions: {
        output: {
          // go embed ignore files start with '_'
          chunkFileNames: "assets/chunk-[name]-[hash].js",
          entryFileNames: "assets/entry-[name]-[hash].js",
          manualChunks(id) {
            const normalized = id.replace(/\\/g, "/");
            if (normalized.includes("commonjsHelpers")) {
              return "react-vendor";
            }
            if (!normalized.includes("/node_modules/")) return undefined;
            if (/\/node_modules\/(react|react-dom|scheduler)\//.test(normalized)) {
              return "react-vendor";
            }
            if (/\/node_modules\/(react-router|react-router-dom)\//.test(normalized)) {
              return "router-vendor";
            }
            if (/\/node_modules\/lucide-react\//.test(normalized)) {
              return "icons-vendor";
            }
            return undefined;
          },
        },
      },
    },
    server: {
      host: "0.0.0.0",
      proxy: isMock
        ? undefined
        : {
            "/api": {
              target: env.VITE_API_TARGET || "http://localhost:3000",
              changeOrigin: true,
              ws: true,
              secure: false,
            },
            "/themes": {
              target: env.VITE_API_TARGET || "http://localhost:3000",
              changeOrigin: true,
              ws: true,
              secure: false,
            },
          },
    },
  };
});
