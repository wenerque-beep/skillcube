# SkillCube / 格物 — V1.1–V2.0 整合记录与后续重构清单

> 本文件汇总截至本次提交时**已完成并验证的代码能力**、**尚未完成 / 因额度上限中断的 V2.0 重构项**，以及**上线前待站长填入的真实链接清单**，便于后续会话直接接手推进。

---

## 一、已完成并已验证落地的核心能力

### 1. 双品牌与双皮肤视觉体系（严格隔离）
- **EN 默认版 `SkillCube` (`data-skin="dark-glass"`)**：深色光学玻璃（`#080B10` / `#38BDF8` / `#818CF8`），纯开源 AI 工具产品定位，零国内平台词、零 RMB 报价、零二维码、零 `blog` / `agency` / `dev shop` / `consultancy` 措辞，并补齐纯 CSS `Gradient Border Flashlight` 悬停高光。
- **ZH 版 `格物` (`data-skin="daylight"`)**：清透日光磨砂风（`#F2F4F0` / `#1A6B58` / `#161B19` / `#C67B28`），克制成熟，无卡通低龄化、无荧光霓虹、无翻墙/代理教程。

### 2. Three.js WebGL 实体化与离线影棚光
- 新增 [src/lib/studio3d.ts](../src/lib/studio3d.ts)：纯离线程序化 `RoomEnvironment` + `PMREMGenerator` 影棚环境反射光 + `512×512` 高 DPI 蚀刻玻璃贴图生成，零外部 HDRI / CDN 依赖。
- 新增 [src/lib/brandIcons.ts](../src/lib/brandIcons.ts)：接入 `simple-icons` 官方原版品牌矢量（阿里云百炼、DeepSeek、字节跳动/火山方舟/即梦、快手/可灵、xAI/Grok、OpenRouter、Gemini、Cloudflare、Anthropic 等），支持 Canvas2D 与 SVG 双端渲染。
- **00 · 首页 Three.js 光学玻璃魔方**（[CubeScene.tsx](../src/components/CubeScene.tsx)）：倒角厚壁 `RoundedBoxGeometry` + `MeshPhysicalMaterial` 物理折射壳体 + 内置旋转发光光学核心 + 动态接地投影 + 拖拽惯性 / 滚轮微调 / 悬停面凸出 / 点击转正进入。
- **全局 · Three.js 3D 精密机械扭蛋机**（[DailyCapsule.tsx](../src/components/DailyCapsule.tsx) / [capsule.css](../src/components/capsule.css)）：
  - 透光球形玻璃舱 + 10 颗双色 3D 胶囊（青瓷 / 琥珀 / 石板蓝 / 黑金带金环）+ 拉丝金属卡环 + 3D 旋钮 + 3 颗联动 LED + 透明挡板出蛋口。
  - 修复了关闭态 `<dialog>` 因 `display: grid` 遮挡整个页面的严重 Bug（严格限定 `.gacha-shell:not([open]) { display: none; }`）。
  - 修复了掉落胶囊下半球与日光背景同色像“半个灯罩”的问题（改为珍珠灰 `#cbd5e1` + 深色金属腰缝环 + 下移至球舱正下方前倾停靠）。
  - 完整四段演出 + 可复制 Prompt/技巧收藏卡 + 本地 `localStorage` 「扭蛋收藏屉」（键名 `skillcube_daily_draw_v1`，已包 `try/catch`）。
- **03 · `/apis/` Three.js 3D 横向透明玻璃机械滚筒**（[Apis.tsx](../src/components/faces/Apis.tsx) / [drum.css](../src/components/faces/drum.css)）：
  - 顶部三轨分段滑块切换（`大语言模型` / `图像模型` / `视频模型`）。
  - 横向物理透光玻璃圆柱壳 + 左右拉丝金属端盖与 6 颗铆钉螺钉 + **右侧 1:1 联动 3D 机械摇柄**。
  - 默认舞台干净无文字墙；**第 1 下点击**正中平台 → 裸眼 3D 官方原版图标卡片破框浮现（背景滚筒虚化 + 鼠标视差微倾）；**第 2 下点击** → 真实优点 / 缺点 + 怎么订阅性价比最高 + 底部固定一键导入（`.env` / `curl` 切换复制 + 官网直达）。
  - 完整补齐 ZH 国内直连（阿里云百炼、硅基流动、DeepSeek、火山方舟、可灵、即梦）、OpenCode Go（支持支付宝）、Grok / xAI（网页端支付宝，无任何翻墙教程）。

### 3. 六大静态路由与当前 V1.1 页面状态
- `Packs`（`/packs/`）：筛选条、主推横幅、16:9 6 层 SVG 封面、路线图禁用态、底部 4 区详情（6 层架构 / 真实文件树 / A/B/C/D 待测槽位 / 可复制安装命令）。
- `Kits`（`/kits/`）：玻璃搁板 + 双面 CSS 3D 盒体（封面 + 竖排书脊）+ EN 开发者模板 + ZH 原创进阶盒与第三方外链展位免责声明（无二清）。
- `Digest`（`/digest/`）：双金属打孔撕页台历 + 上月归档空态 + 左侧 `1px` 竖轴时间轴。
- `Playbooks`（`/playbooks/`）：错落物理索引抽屉 + CLI 命令槽（`1.6s` 打勾反馈）+ ZH 五大创作者平台无脑通关清单（抖音小站、抖音兴趣卡、快手 Yoola、快手星火计划、B站 Toy）。
- `Studio`（`/studio/`）：双层画框样板墙 + 四角铆钉透明磨砂亚克力铭牌（EN 开源协作与云端评测路线图；ZH `¥99–299` / `¥500+`、`接单范围 ✓` vs `明确不接 ×`、飞书表单与二维码槽）。

### 4. 社区、工程化与校验
- 新增 [CONTRIBUTING.md](../CONTRIBUTING.md)、[.github/ISSUE_TEMPLATE/submit-pack.yml](../.github/ISSUE_TEMPLATE/submit-pack.yml)、config-gated [GiscusSlot.tsx](../src/components/GiscusSlot.tsx)。
- 清理 [README.md](../README.md) 中所有未上线占位符。
- 保留双真实下载包：`public/downloads/everyday-suite.zip`、`public/downloads/wechat-baijiahao-writer.zip`，以及 `public/_redirects`、`public/data/daily-digest.json`、`public/data/capsule-pool.json`。

---

## 二、尚未完成 / 待继续打磨的 V2.0 重构清单

> **中断原因说明**：本轮已启动 4 个 Claude 5.5 蜂群工兵（`art-director`、`architect-3d`、`assets-builder`、`intel-builder`）并行推进 V2.0 全面重构，但 4 名工兵在启动执行后不久全部触发平台第三方模型 **429（5 小时额度上限）** 并停止，未向仓库写入新代码。以下任务完整保留，待额度恢复或切换工具后直接继续执行。

1. **全局艺术方向统一与顶层微动效精修**
   - 对标非 AI 顶级工业与互动站点（Teenage Engineering OP-1/TP-7、Braun / Dieter Rams、Lusion.co、Active Theory、Codrops WebGL 玻璃折射）。
   - 统一双皮肤动效阻尼曲线、字体反差、哑光/玻璃对比度与 1440px / 390px 响应式留白节奏。
2. **3D 光学核心深化（`studio3d.ts` / `CubeScene.tsx` / `Apis.tsx` / `DailyCapsule.tsx`）**
   - 在 `studio3d.ts` 中加入更高反差的程序化柔光箱反射板，进一步增强玻璃边缘折射与金属高光。
   - 进一步强化 `/apis/` 第 1 下点击时的裸眼 3D 破框厚度、弹簧缩放与多层亚克力景深。
   - 清空测试浏览器 `localStorage`（`skillcube_daily_draw_v1`）后，补拍一张 **3D 扭蛋机落蛋完成态（含金属腰缝环 + 珍珠灰下半球）** 与 **空中旋开态** 的实机验收截图。
3. **`/packs/` V2.0 重构（Steam 模组货架 × 积木装配台）**
   - 移除重复的通用菱形 `6-LAYER STACK` 封面，为 `PACK 001`（`everyday-suite`）、`PACK 002`（`wechat-baijiahao-writer`）及两张路线图卡各自设计**独一无二的 16:9 UI 工作流架构 SVG 封面**。
   - 新增 Vite `?raw` 真实文件在线预览检查器（点击 `SKILL.md` / `README_QUICKSTART.md` / `CHANGELOG.md` / `qa-gate.md` / `weekly-report.md` / `template.html` 右侧直接看真实文件内容）+ 4 客户端导入命令生成器。
4. **`/kits/` V2.0 重构（厚壁 3D 亚克力收藏盒 × 开盒前后对比）**
   - 增强 3D 盒体顶面厚度折射、钢印编号、条码纹与金属拉丝侧脊质感。
   - 点击「开盒检视」展开双栏 **Before / After 真实前后对比样例** + `Step 1 → Step 4` 工作流清单。
5. **`/digest/` V2.0 重构（双环撕页台历 × 极客情报卡）**
   - 增加顶部分类筛选胶囊（`All` / `Agent` / `MCP` / `UI` / `Writing`）。
   - 用人话痛点翻译、适用人群与亮点标签替换现有批量脚本模板简介，并在每条卡片增加一键复制 `git clone` 试跑条。
6. **`/playbooks/` V2.0 重构（三维交互命令拼装器 + 平台准备度进度条）**
   - 勾选「客户端 × 系统（macOS / Linux / Windows PowerShell）× 技能包」，实时生成零出错安装与校验命令。
   - ZH 5 大平台卡片升级为可勾选自检项并实时计算准备进度条（例如 `3/5 已就绪`，EN 严格隐藏）。
7. **`/studio/` V2.0 重构（画廊装裱拆解 + 需求摘要生成器）**
   - 点击任一装裱样板可弹出交付物清单与结构拆解。
   - 底部增加 3 步点选式需求摘要生成器，一键复制结构化摘要去填飞书表或发邮件。
8. **外部工具与免费视觉素材接入前提**
   - **Google Flow（Nano Banana 3）**：需在客户端插件管理器启用 `flow-studio` 插件，并在桌面 Chrome 开启远程调试（`chrome://inspect/#remote-debugging`）后新开会话接管生成封面/循环微动效。
   - **环境变量第三方 API**：本机已检测到相关变量名（如 `ANTHROPIC_AUTH_TOKEN`、`ANTHROPIC_BASE_URL`、`DEEPSEEK_API_KEY`、`DASHSCOPE_API_KEY`、`RUNNINGHUB_API_KEY`、`TRIPO_API_KEY`、`DEEPKEY_API_KEY`），如需用其批量生成文案或视觉资产，后续可直接编写显式本地脚本调用（仓库内严禁提交任何密钥）。

---

## 三、待站长上线前填入的真实链接清单

所有配置均集中在 [src/data/content.ts](../src/data/content.ts)：

1. **域名邮箱与联系入口**：`email`（当前：`hello@skillcube.dev`），`SITE_CONFIG.inquiry` 会自动跟随更新。
2. **GitHub 仓库与 Giscus 评论**：确认 `SITE_CONFIG.repo`；在 GitHub 开启 Discussions 并安装 Giscus app 后，填入 `SITE_CONFIG.giscus.repoId` 与 `categoryId` 并将 `enabled` 设为 `true`。
3. **Cloudflare Pages 正式域名**：上线后补入 [README.md](../README.md) 顶部。
4. **API 服务商返佣 / 推广链接（`referralUrl: { en: null, zh: null }`）**：阿里云百炼、硅基流动、DeepSeek、火山方舟、可灵、即梦、OpenCode Go、Grok / xAI、OpenRouter、Google AI Studio、Cloudflare Workers AI、OpenAI、Anthropic、fal.ai、Stability AI、Runway、Luma。
5. **ZH Studio 表单与联系二维码**：`studio.zh.formUrl`（飞书需求表真实链接）、`studio.zh.qrSrc`（图片放到 `public/` 后填路径如 `/contact-qr.png`）。
6. **ZH 外部店铺与第三方作品**：`kits.zh.stores`（小红书店铺、闲鱼、爱发电）、`kits.zh.thirdPartyItems`。
7. **ZH 五大创作者平台官方入口**：`creatorPlatforms` 中抖音小站、抖音兴趣卡、快手 Yoola、快手星火计划、B站 Toy 的 `url`。
