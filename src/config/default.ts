// 配置类型定义
export type BackgroundMode = "gradient" | "image" | "api";
export type BackgroundApiRefresh = "visit" | "interval" | "daily";
export type HitokotoLine = "cn" | "international" | "custom";
export type ParticleSeasonMode = "auto" | "spring" | "summer" | "autumn" | "winter";
export type ParticleDensity = "low" | "medium" | "high";
export type StatsBarStyle = "bento" | "bubble";
export const allStatsBarStyles: StatsBarStyle[] = ["bento", "bubble"];
export type FontPreset =
  | "jakarta-noto"
  | "lxgw-wenkai"
  | "rounded"
  | "inter-noto"
  | "serif"
  | "system"
  | "custom";
export type FontMirror =
  | "auto"
  | "loli"
  | "geekzu"
  | "fontim"
  | "google"
  | "custom";

export interface ConfigOptions {
  isShowConfigEditButtonInLogined: boolean; // 是否在登录时显示配置编辑按钮
  enableLiquidGlass: boolean; // 是否启用液态玻璃视觉系统
  enableParticles: boolean; // 是否启用季节粒子效果
  particleSeason: ParticleSeasonMode; // 粒子季节样式
  particleDensity: ParticleDensity; // 粒子密度
  enableAmbientDock: boolean; // 是否启用右下角悬浮控制坞
  primaryNodeName: string; // 置顶为主机大卡的节点名称或 UUID
  enableDetailGauges: boolean; // 是否在详情页顶部显示实时仪表板
  fontPreset: FontPreset; // 主题字体预设
  fontMirror: FontMirror; // Google Fonts 加载源（国内镜像/官方/自建）
  fontCustomMirrorOrigin: string; // 自建 Google Fonts 反代域名
  customGoogleFont: string; // 自定义 Google Fonts 字体名或链接
  customFontCssUrl: string; // 自定义第三方/国内 CDN 字体 CSS 链接
  customFontFamily: string; // 自定义 font-family 名称
  backgroundMode: BackgroundMode; // 背景模式：内置渐变 / 静态图片 / 随机图片 API
  backgroundApiUrl: string; // 桌面端随机图片 API 地址
  backgroundApiUrlMobile: string; // 移动端随机图片 API 地址
  backgroundApiRefresh: BackgroundApiRefresh; // 随机图换图时机
  backgroundApiIntervalMinutes: number; // 定时换图间隔（分钟）
  backgroundApiCacheBust: boolean; // 是否在随机图地址后追加防缓存参数
  backgroundDim: number; // 背景调光强度（0-60%）
  backgroundBlur: number; // 背景模糊半径（0-64px）
  enableHitokoto: boolean; // 是否启用页脚一言
  hitokotoLine: HitokotoLine; // 一言线路
  hitokotoCustomEndpoint: string; // 一言自建实例地址
  hitokotoCategories: string; // 一言分类（逗号分隔）
  hitokotoMaxLength: number; // 一言最长字数
  mainWidth: number; // 主内容宽度百分比
  backgroundImage: string; // 桌面端静态背景图片 URL
  backgroundImageMobile: string; // 移动端静态背景图片 URL
  enableVideoBackground: boolean; // 是否启用视频背景
  videoBackgroundUrl: string; // 桌面端视频背景 URL
  videoBackgroundUrlMobile: string; // 移动端视频背景 URL
  backgroundAlignment: string; // 背景对齐方式
  enableBlur: boolean; // 是否启用磨砂模糊
  blurValue: number; // 磨砂玻璃模糊值
  blurBackgroundColor: string; // 磨砂玻璃背景颜色
  enableTransparentTags: boolean; // 是否启用标签透明背景
  tagDefaultColorList: string; // 标签默认颜色列表
  selectThemeColor: ColorType; // 默认主题颜色
  enableLocalStorage: boolean; // 是否启用本地存储
  selectedDefaultView: ViewModeType; // 默认视图模式
  selectedDefaultAppearance: AppearanceType; // 默认外观模式
  statusCardsVisibility: string; // 状态卡片显示控制
  selectedHeaderStyle: HeaderStyle; // 标题栏样式
  enableLogo: boolean; // 是否启用 Logo
  logoUrl: string; // Logo 图片 URL
  enableTitle: boolean; // 是否启用标题
  titleText: string; // 标题文本
  enableSearchButton: boolean; // 是否启用搜索按钮
  enableAdminButton: boolean; // 是否启用管理员按钮
  selectedFooterStyle: FooterStyle; // 页脚样式
  enableJsonRPC2Api: boolean; // 是否启用 JSON-RPC2 API 适配
  isShowStatsInHeader: boolean; // 是否在标题栏中显示统计信息
  mergeGroupsWithStats: boolean; // 是否在统计栏中合并分组
  enableStatsBar: boolean; // 是否启用统计栏
  selectedStatsBarStyle: StatsBarStyle; // 统计栏显示样式
  enableSortControl: boolean; // 是否启用排序控制
  isOfflineNodesBehind: boolean; // 是否启用离线节点置后显示
  enableGroupedBar: boolean; // 是否启用分组栏
  defaultSelectedGroup: string; // 默认选择展示分组
  selectMobileDefaultView: ViewModeType; // 移动端默认展示视图
  enableSwap: boolean; // 是否启用 SWAP 显示
  pingChartTimeInPreview: number; // 预览详情的延迟图表时间范围，单位为小时
  enableInstanceDetail: boolean; // 是否启用实例详情
  enablePingChart: boolean; // 是否启用延迟图表
  enableConnectBreaks: boolean; // 是否启用连接断点
  pingChartMaxPoints: number; // 延迟图表最大点数
  isShowHWBarInCard: boolean; // 是否在卡片中显示硬件信息栏
  isShowValueUnderProgressBar: boolean; // 是否在流量进度条下方显示数值
  selectTrafficProgressStyle: "circular" | "linear"; // 流量进度条样式
  enableListItemProgressBar: boolean; // 是否启用列表视图进度条
  customTexts: string; // 自定义 UI 文本
}

// 默认配置值
export const DEFAULT_CONFIG: ConfigOptions = {
  isShowConfigEditButtonInLogined: true,
  enableLiquidGlass: true,
  enableParticles: true,
  particleSeason: "auto",
  particleDensity: "medium",
  enableAmbientDock: true,
  primaryNodeName: "",
  enableDetailGauges: true,
  fontPreset: "jakarta-noto",
  fontMirror: "auto",
  fontCustomMirrorOrigin: "",
  customGoogleFont: "",
  customFontCssUrl: "",
  customFontFamily: "",
  backgroundMode: "image",
  backgroundApiUrl: "",
  backgroundApiUrlMobile: "",
  backgroundApiRefresh: "visit",
  backgroundApiIntervalMinutes: 30,
  backgroundApiCacheBust: true,
  backgroundDim: 25,
  backgroundBlur: 0,
  enableHitokoto: true,
  hitokotoLine: "cn",
  hitokotoCustomEndpoint: "",
  hitokotoCategories: "",
  hitokotoMaxLength: 30,
  mainWidth: 85,
  backgroundImage: "/assets/Moonlit-Scenery.webp",
  backgroundImageMobile: "",
  enableVideoBackground: false,
  videoBackgroundUrl: "/assets/LanternRivers_1080p15fps2Mbps3s.mp4",
  videoBackgroundUrlMobile: "",
  backgroundAlignment: "cover,center",
  enableBlur: true,
  blurValue: 14,
  blurBackgroundColor: "rgba(255, 255, 255, 0.5)|rgba(0, 0, 0, 0.5)",
  enableTransparentTags: true,
  tagDefaultColorList:
    "ruby,gray,gold,bronze,brown,yellow,amber,orange,tomato,red",
  selectThemeColor: "blue",
  enableLocalStorage: true,
  selectedDefaultView: "grid",
  selectedDefaultAppearance: "system",
  statusCardsVisibility:
    "currentTime:true,currentOnline:true,regionOverview:true,trafficOverview:true,networkSpeed:true",
  selectedHeaderStyle: "levitation",
  enableLogo: false,
  logoUrl: "/assets/logo.png",
  enableTitle: true,
  titleText: "Komari",
  enableSearchButton: true,
  enableAdminButton: true,
  selectedFooterStyle: "followContent",
  enableJsonRPC2Api: false,
  isShowStatsInHeader: false,
  mergeGroupsWithStats: false,
  enableStatsBar: true,
  selectedStatsBarStyle: "bento",
  enableSortControl: false,
  isOfflineNodesBehind: false,
  enableGroupedBar: true,
  defaultSelectedGroup: "",
  selectMobileDefaultView: "grid",
  enableSwap: true,
  pingChartTimeInPreview: 1,
  enableInstanceDetail: true,
  enablePingChart: true,
  enableConnectBreaks: false,
  pingChartMaxPoints: 0,
  isShowHWBarInCard: true,
  isShowValueUnderProgressBar: false,
  selectTrafficProgressStyle: "circular",
  enableListItemProgressBar: true,
  customTexts: "",
};

// 定义颜色类型
export type ColorType =
  | "ruby"
  | "gray"
  | "gold"
  | "bronze"
  | "brown"
  | "yellow"
  | "amber"
  | "orange"
  | "tomato"
  | "red"
  | "crimson"
  | "pink"
  | "plum"
  | "purple"
  | "violet"
  | "iris"
  | "indigo"
  | "blue"
  | "cyan"
  | "teal"
  | "jade"
  | "green"
  | "grass"
  | "lime"
  | "mint"
  | "sky";

export const allColors: ColorType[] = [
  "ruby",
  "gray",
  "gold",
  "bronze",
  "brown",
  "yellow",
  "amber",
  "orange",
  "tomato",
  "red",
  "crimson",
  "pink",
  "plum",
  "purple",
  "violet",
  "iris",
  "indigo",
  "blue",
  "cyan",
  "teal",
  "jade",
  "green",
  "grass",
  "lime",
  "mint",
  "sky",
];

export type AppearanceType = "light" | "dark" | "system";
export const allAppearance: AppearanceType[] = ["light", "dark", "system"];

export type ViewModeType = "grid" | "table" | "compact";

export type SiteStatus =
  | "public"
  | "private-unauthenticated"
  | "private-authenticated"
  | "authenticated";

export type HeaderStyle = "fixed" | "levitation";
export type FooterStyle = "fixed" | "levitation" | "followContent" | "hidden";
