# Purcarte-Rice

基于 [Montia37/komari-theme-purcarte](https://github.com/Montia37/komari-theme-purcarte) 二次开发的 **Komari Monitor** 液态玻璃风格主题，将原探针项目的全套液态玻璃视觉、随机图片 API 背景设置、一言与仪表可视化统一融合到 Komari 中。

## 核心特性

- **统一液态玻璃视觉系统（Liquid Glass + Standard Surface）**：
  - 控制层（顶栏、一言胶囊、页脚胶囊、下拉菜单、显示设置浮层、编辑配置侧栏、Toast 通知与右下角控制坞）统一采用液态玻璃（轻模糊、镜面方向性高光描边、桌面 Chromium 边缘光学折射）。
  - 内容层（统计栏、分组栏、主机大卡、节点卡片、详情信息卡与历史图表卡）统一采用标准磨砂材质（24px/28px 圆角、方向高光边、中性玻璃轨道与单色克制控件）。
  - 支持 **完整 / 标准 / 简化** 三档自动降级与掉帧自动回落；顶栏内置「显示设置」浮层，访客可在本机自由切换外观（明亮 / 黑暗 / 跟随系统）、玻璃档位与动效开关。
- **随机图片 API 与多层背景系统**：
  - 三种背景模式：**内置明暗双色渐变（gradient）**、**静态背景图（image）**、**随机图片 API（api）**，同时保留视频背景及 `亮色|暗色` 管道符与移动端独立链接。
  - 支持换图时机：**每次打开（visit）**、**定时更换（interval，1–1440 分钟）**、**每天一张（daily）**，以及可选 `?_=` 防缓存参数。
  - 三层兜底机制：随机图片 API（8 秒超时）→ 静态背景图 → 内置双色渐变；首次进入页面时等待背景图解码渲染就绪后再揭开主界面，避免闪现黑底；后续切换新图 600ms 平滑淡入，手动换图失败保留当前壁纸。
  - 支持 **背景调光强度（0–60%）** 与 **背景模糊半径（0–64px）**，右侧配置面板支持实时拖动滑块预览。
- **右下角悬浮液态玻璃控制坞（AmbientDock）**：
  - 随机图模式下支持一键「换一张背景」；一键「隐藏界面查看背景」进入纯净壁纸观赏模式（点击空白或按 `Esc` 恢复）；滚动后平滑展开「回到顶部」。
- **一言（Hitokoto）**：
  - 页脚居中液态玻璃胶囊展示，外链至 `hitokoto.cn?uuid=...`，支持一键复制与 3 秒冷却换一句、`sessionStorage` 会话缓存与 3 秒超时兜底。
  - 支持国内线路、海外线路、自建实例、12 分类可视化芯片多选与最长字数配置。
- **精选字体预设与自定义字体（Google Fonts 国内多镜像加速）**：
  - 默认换用 **`Plus Jakarta Sans` + 思源黑体（`Noto Sans SC`）**，内置**霞鹜文楷（ZeoSeven 国内高速 CDN）**、**柔润圆体（Quicksand + 禅圆体）**、**Inter**、**思源宋体**及**系统默认**共 6 套预设。
  - 支持自由定制：输入任意 Google Fonts 字体名、粘贴完整 Google Fonts CSS 链接（自动改写镜像域名），或填写国内第三方/自托管字体 CSS（如 ZeoSeven Fonts）。
  - 内置 `auto` 智能回退加载器，按 `fonts.loli.net` → `fonts.geekzu.org` → `fonts.font.im` → `fonts.googleapis.com`（及自建反代域名）顺序带 3.5 秒超时自动切换并缓存首个连通节点。
- **四季粒子效果（默认开启）**：
  - 按访客当前月份自动判断季节并渲染 2D Canvas 粒子：冬季飘雪与六角雪花、春季飘樱花花瓣、夏季流萤光斑、秋季红枫与银杏落叶，自动适配明亮/黑暗配色。
  - 支持后台开关、季节手动锁定与密度档位（`low` / `medium` / `high`），访客也可在顶栏「显示设置」浮层按本机偏好独立开关，关闭动效或切后台标签时自动暂停。
- **双样式顶栏统计信息栏**：
  - 保留五联等高液态玻璃 Bento 指标卡（`bento`），新增「大气泡问候栏（`bubble`）」样式：单个液态玻璃大气泡聚合全部统计指标，左侧配备大字问候（随机展示中文「你好！」、英文「Hello!」、日文「こんにちは！」，点击可切换语言）。
  - 支持在主题配置与统计栏设置菜单中一键切换样式。
- **仪表可视化与置顶主机大卡**：
  - 可选通过 `primaryNodeName` 指定首页置顶主机大卡（CPU 环形表、内存波浪液位球、硬盘弧形表）；节点详情页顶部配备四联实时仪表板。
  - 完整保留 PurCarte 的网格 / 紧凑 / 表格三视图、分组、搜索、排序、流量环、到期进度条、负载与 Ping 图表以及 JSON-RPC2 / REST / WebSocket 支持。
- **全链路懒加载（Lazyload）性能优化**：
  - **按需代码分割**：`recharts` 图表库、节点详情弹窗、管理员配置侧栏（含 `komari-theme.json` 与通知组件）、季节粒子画布、页脚一言以及紧凑/表格视图、置顶主机大卡均独立拆分并按需加载，大幅缩减主页首屏 JS 体积。
  - **视口与列表渐进加载**：大节点列表采用基于 `IntersectionObserver` 的渐进分批渲染（适配自定义滚动容器，提前 480px 预挂载）与 `React.memo` 局部更新；详情页图表区在接近视口时按需挂载；全部国旗与系统图标启用 `loading="lazy"` + `decoding="async"`，并在悬停/聚焦节点链接或配置按钮时提前静默预热对应分片。

## 安装与更新到 Komari

- 主题仓库与 Release 更新地址：[ricecakey06/komari-theme-purcarte-rice](https://github.com/ricecakey06/komari-theme-purcarte-rice)（`komari-theme.json` 中的 `url` 已指向该仓库，便于在 Komari 后台检查与获取更新）。

```bash
cd Purcarte-Rice
npm install
npm run pack
```

执行后会生成标准主题压缩包 `Purcarte-Rice.zip`（根目录直接包含 `komari-theme.json`、`preview.png` 与 `dist/`）。登录 Komari 管理后台 → **主题管理** → 上传 `Purcarte-Rice.zip`（或从 Releases 下载最新版本）并启用 **Purcarte-Rice** 即可。

## 本地开发与调试

```bash
cd Purcarte-Rice

# 使用内置 Mock 数据独立预览（无需 Komari 后端，默认管理员登录态）
npm run dev:mock

# 代理到真实 Komari 后端（默认 http://localhost:3000，可用 VITE_API_TARGET 覆盖）
npm run dev

# 质量检查、测试、构建与打包
npm run typecheck
npm run lint
npm test
npm run build
npm run pack
```

## 致谢

- 主题底座与 Komari API 适配基于 [Montia37/komari-theme-purcarte](https://github.com/Montia37/komari-theme-purcarte)（MIT License）。
