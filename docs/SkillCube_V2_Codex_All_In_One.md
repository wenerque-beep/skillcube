# SkillCube / 格物 — Codex 唯一真理全量整合执行书（V2.0 All-in-One）

> **致 Codex（务必先读完本声明再动任何一行代码）**：
> 你此前只见过仓库里的 V1.0 基线和旧版 `docs/V1.1_UPGRADE_SPEC.md`，**你不知道我们在中后段已经敲定的全部美术、光影、3D 建模、裸眼 3D、长按拖拽涂鸦重涂以及各板块的严格独立玩法设计**。
> 本文档已将全部新要求合并为**唯一权威规范**。请第一步先将旧的 `docs/V1.1_UPGRADE_SPEC.md` 移入 `docs/archive/`（或删除），彻底废除其中“禁止 Three.js / WebGL / GSAP、纯 CSS 3D、极简白框”的旧枷锁，再严格按本文档逐项实现。

---

## 一、全局解放与技术架构底线

### 1. 全面解放前端 3D 与动效栈
- **允许并强制使用**：`three`、`@types/three`、`gsap`（或物理弹簧库）、Canvas 2D / WebGL Shader、轻量物理碰撞（`cannon-es` 或刚体/弹簧物理）。
- **必须保持的工程底线**：
  1. **纯静态零后端**：`Vite + React 19 + TypeScript + Tailwind CSS v4`，可直接部署 Cloudflare Pages（保留 `public/_redirects`: `/* /index.html 200`）；无数据库、无登录、无收单（零二清）。
  2. **Three.js 独立分包懒加载**：所有 Three.js 场景必须封装在 `src/components/three/` 并使用 `React.lazy()` 按需加载，同时提供 WebGL 异常降级兜底，不阻塞首屏。
  3. **本地持久化安全**：所有 `localStorage` 读写必须包裹 `try/catch`。

### 2. 核心产品哲学：反极简 · 强个人主义 · 独立好玩的艺术玩具箱
- **彻底拒绝极简主义与 AI 模板味**：本项目不是为了迎合流量做的大路货 SaaS，也不是“1px 淡灰边框 + 大片死白留白”的冷冰冰白框。它必须做到**上手零门槛（点点点、拽拽拽一秒懂）**，同时拥有**极强的美术复杂度、动态视效（Motion-First）、去方框异形张力与真实可用的 Build 感产出**。
- **双品牌与双皮肤严格隔离**：

| 维度 | 英文默认版 `SkillCube` (`data-skin="dark-foundry"`) | 中文版 `格物` (`data-skin="daylight-zine"`) |
|---|---|---|
| **视觉定位** | 深色光学精密机能 × 荧光涂鸦重涂（暗黑实验装置） | 日光潮流印刷画册 × 厚涂重涂笔触（手工艺术玩具箱） |
| **复杂基座（拒绝纯黑/死白）** | 底 `#070A10` → 凹槽 `#0B111C` → 面 `#111A29/82%`；叠光学坐标标尺、暗部网格、四角十字准星 | 底 `#ECECE6` → 凹槽 `#DDE1D9` → 面 `#FAFAF7/88%`；叠半调印刷网点、工程刻度线、四角十字准星 |
| **重涂撞色体系** | 光学青 `#22D3EE` · 酸性绿 `#A3E635` · 涂鸦品红 `#F43F5E` · 钛白 `#F8FAFC` | 青瓷 `#166956` · 朱砂红 `#E0452C` · 暖琥珀 `#DF8B26` · 炭墨 `#141817` |
| **对比度与禁区** | 正文对比度 ≥12:1；**严禁**中文电商词（小红书/闲鱼/爱发电/飞书/抖音）、二维码、人民币、代理词及 `blog`/`agency`/`dev shop`/`consultancy` | 正文对比度 ≥12:1；**严禁**低龄卡通糖果风、无关风景壁纸（星空/雪山/水墨）、无关钢笔/茶杯插画、灰产/代审/绕过教程 |

---

## 二、Three.js 摄影棚光影、PBR 材质与涂鸦拖尾引擎（硬参数锁死）

### 1. 摄影棚级渲染管线（严禁只放默认 `AmbientLight + DirectionalLight`）
```ts
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = skin === 'daylight-zine' ? 1.1 : 1.26;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
// 必须通过 PMREMGenerator 加载 RoomEnvironment 赋值给 scene.environment，杜绝玻璃与金属发灰发死
```

### 2. 三点摄影棚布光坐标表
| 灯光角色 | 坐标 `(x, y, z)` | `daylight-zine`（格物日光） | `dark-foundry`（SkillCube 暗玻） | 作用 |
|---|---|---|---|---|
| **主柔光 Key** | `(4.5, 6.2, 5.5)` | `#FFF9EE` / 强度 `2.5`（投射柔影） | `#E0F2FE` / 强度 `2.9`（投射柔影） | 塑造立体明暗交界线 |
| **补光 Fill** | `(-5.0, 2.0, 4.0)` | `#E5F3EE` / 强度 `1.15` | `#818CF8` / 强度 `0.95` | 提亮暗部，杜绝死黑 |
| **轮廓背光 Rim** | `(0.0, 4.0, -5.5)` | `#FFFFFF` / 强度 `1.9` | `#22D3EE` / 强度 `2.6` | 勾出透明玻璃外壳的锐利高光边缘 |
| **接触阴影** | 物体底部 `y = -1.65` | 软投影平面 `opacity: 0.16` | 软投影平面 `opacity: 0.42` + 微弱地光 | 让 3D 器物稳稳“落”在基座上 |

### 3. PBR 物理材质预设（严禁用 `opacity` 假冒玻璃）
- **高透光学玻璃/亚克力壳**（滚筒外筒、扭蛋球舱、魔方外壳）：`MeshPhysicalMaterial({ transmission: 0.92, ior: 1.48, thickness: 0.65, roughness: 0.06, metalness: 0, clearcoat: 1.0, clearcoatRoughness: 0.05, envMapIntensity: 1.45 })`
- **拉丝阳极氧化金属**（端盖、旋钮、刻度环）：`metalness: 0.86, roughness: 0.28, clearcoat: 0.35, envMapIntensity: 1.3`
- **双色烤漆扭蛋胶囊**：`roughness: 0.14, clearcoat: 1.0`，上半壳高饱和撞色 + 下半壳珠光白 `#F5F7F5`。

### 4. 全局 60fps 涂鸦重涂拖尾引擎（`src/components/fx/OverpaintTrailCanvas.tsx`）
- 全屏透明 `<canvas>`（`pointer-events: none`），暴露 `addOverpaintSegment(x1, y1, x2, y2, speed)` 与 `burstOverpaint(cx, cy)`；
- 在长按拖拽、高速甩筒、撕封条、拧开扭蛋时，实时绘制**随速度变粗的厚涂笔触带 + 白色色散偏移残影 + 飞溅颜料粒子**，停手后按 `0.91` 衰减优雅消散；
- 配合 Web Audio 合成的克制机械棘轮/咔嗒/爆裂音效（顶栏提供一键静音开关）。

---

## 三、全站 8 大独立模块严格执行细则（零省略）

### 00. 首页中枢 — 光学玻璃魔方（`src/components/three/OpticalCubeCanvas.tsx`）
- **镜头与建模**：`PerspectiveCamera(fov = 35)`，使用 `RoundedBoxGeometry` 建 6 面倒角厚壁光学玻璃块，内部悬浮 6 套完全不同的微缩发光几何装置（绝非平面文字贴纸）。
- **好玩交互**：支持自由拖拽 360° 惯性旋转，高速甩动触发边缘重涂光轨；悬停单面时该面沿法线外凸 `0.16` 单位并弹出斜贴标签，点击平滑切入对应板块。

### 01. 正面 `Packs` — 免费技能包【独立装置：街头贴纸墙 × Steam 实体卡带装机台】
- **痛点彻底清除**：**100% 删除**所有重复的 `6-LAYER STACK` 线框菱形与方格纸占位图。
- **独立美术与好玩交互**：每个技能包做成一枚**独立 16:9 潮流印刷/机能电路封面实体卡带**（体现该包真实模块节点，角落带斜贴重涂封条：版本号/文件数/MIT 徽章）。悬停触发光栅折射与贴纸弹动；点击“插入卡带”触发机械推入动效 + 笔触闪现，展开下方积木装配台。
- **真实 Build 感**：
  - 交互式文件树：可在线点选查看 `everyday-suite`、`wechat-baijiahao-writer` 内真实 `SKILL.md` / `README_QUICKSTART.md` / 模板摘要；
  - 客户端一行导入命令生成器：切换 `Codex` / `Claude Code` / `OpenCode` / `WorkBuddy`，实时拼出对应目录解压命令 + 一键复制 + `.zip` 直接下载。

### 02. 右面 `Kits` — 精品工具包【独立装置：亚克力潮玩盲盒展柜 × 撕封条拆盒对比台】
- **独立美术**：废除“白卡片 + 1px 小图标 + 大片留白”；渲染为**带真实 3D 厚度、彩色拉丝封脊、钢印编号（`KIT-01`）与斜贴透明封条的实体收藏盒**，分“原创进阶盒”与“第三方创作者外链展柜”两层实体搁板。
- **好玩交互**：悬停盒体沿 Y 轴微转 `12°` 露出封脊厚度；点击或拖动“撕开封条”触发封条撕裂动效 + `burstOverpaint` 涂鸦星花，盒体展开为双栏拆解台。
- **真实 Build 感**：左栏呈现**真实 Before（杂乱原稿）↔ After（跑完工具包产出的结构化成品）对比样例**；右栏列明 4 步工作流步骤 + 明确标明“站外直达（本站不经手收款）”的外链按钮。

### 03. 背面 `APIs` — AI 模型接口【独立装置：透明光学圆柱滚筒 × 异形长按拖拽重涂铭牌】
- **镜头与建模**：`src/components/three/TransparentDrumCanvas.tsx`，`fov = 34`，真实 Three.js 高透玻璃圆柱筒 + 上下拉丝金属端盖 + 精密刻度环；顶部三轨切换（`文本与编程` / `生图视觉` / `视频生成`）。
- **强制三态裸眼 3D + 长按拖拽交互（严禁做成方框卡片！）**：
  1. **态 0（滚筒停靠）**：滚轮/拖拽/拨片带棘轮阻尼转动，松手 `280ms` 吸附回正中央对焦窗；
  2. **态 1（第一下点击 → 异形裸眼 3D 破框 + 长按拖拽重涂）**：弹出的**绝不是圆角矩形卡片**，而是**独立 3D 雕塑徽标 + 错位倾斜大号字体 + 斜切重涂笔触层**沿 Z 轴物理冲出透明圆筒边界 15%–20%（严禁被 `overflow: hidden` 裁切），同时背后圆筒景深虚化；用户可**长按鼠标/手指直接拽着它在屏幕内甩动**，基于速度矢量 `(vx, vy)` 产生动态倾斜与挤压拉伸，并在 `OverpaintTrailCanvas` 上实时拉出涂鸦重涂笔触与色散残影拖尾，松手按弹簧阻尼（`stiffness: 210, damping: 18`）回弹；
  3. **态 2（第二下点击 → 展开右侧实用配置面板）**：聚焦展示完整选型与接入面板。
- **真实 Build 感（彻底清除空话）**：严禁出现“按模型与地域计费，新用户常见免费额度”等废话！每条必须补齐真实字段：`verdict`（一句话明确选型结论）、`quota`、`access`、`protocol`、`baseUrl`、`sampleModel`、`officialUrl`，并提供 `.env` / `curl` 双标签切换 + 一键复制 + 官方控制台直达。

### 04. 左面 `Digest` — 每日开源速报【独立装置：金属双环撕页台历 × 地下情报剪切板】
- **独立美术与好玩交互**：左侧为带金属双环与虚线齿孔的实体台历，支持**点击/下滑物理撕页翻阅**“今日”与“上月归档”；右侧为带荧光笔划重点与手写圈注质感的高对比度情报时间轴，顶部配实体胶囊筛选器（`全部` / `Agent` / `MCP` / `UI` / `写作办公`）。
- **必须同步改造 `scripts/fetch_github_digest.py`**：
  - **删除**原第 71–72 行硬编码的复读机模板句 `f"项目聚焦{zh}。最近一次推送于 {pushed}。"`；
  - 在合规过滤前提下提取真实亮点标签、`license`（开源协议）、安全清洗后的用途摘要，并在前端每条速报右侧提供**一键复制 `git clone <repo>`** 与 GitHub 直达按钮。

### 05. 顶面 `Playbooks` — 实战指南【独立装置：重型工业金属索引抽屉 × 积木命令拼装器】
- **独立美术与好玩交互**：模拟工业桌面错位 4 标签金属索引抽屉（`CLI 接入` / `平台自检` / `写作工作流` / `免费算力`），切换时抽屉带物理滑轨阻尼滑出，底部保留叠放纸页层次。
- **真实 Build 感**：
  - **积木式命令拼装器**：点选「客户端（Codex / Claude Code / OpenCode / WorkBuddy）」×「系统（macOS / Linux / Windows PowerShell）」×「目标技能包」，积木块咔嗒吸合，实时输出零出错的一行安装与验证命令（一键复制）；
  - **交互式平台合规自检清单（ZH 专属，EN 严格隐藏）**：支持实际勾选 5 大平台准备项，勾选触发手绘红笔打钩动效，顶部实时计算“当前准备度进度条”（仅合规自检，严禁代审或绕过）。

### 06. 底面 `Studio` — 样板与协作【独立装置：画廊重涂展墙 × 铆钉透明铭牌 × 拨钮需求拼单器】
- **独立美术与好玩交互**：上半部为双层卡纸装裱画廊展墙（展示 `everyday-suite v1.0.0`、`SkillCube / 格物` 等真实上线样板，带斜贴博物馆展签，点击直接查看交付物结构）；下半部为四角带金属铆钉的透明磨砂亚克力铭牌，左右清晰对照“接单范围 ✓”与“明确红线 ×”。
- **真实 Build 感**：底部嵌入 **3 步机械拨钮需求摘要拼装器**（拨动需求类型 / 周期 / 是否有脱敏样例），实时生成一段结构化沟通摘要并支持一键复制去填飞书表或发邮件。

### 全局王牌：右上角「每日签到精密机械扭蛋机」（`src/components/three/GachaponMachineCanvas.tsx`）
- **独立美术与建模**：`fov = 36`，相机微俯 `12°`；上半部高透玻璃球舱内含 10 颗双色 PBR 烤漆 3D 胶囊；下半部哑光工业机身 + **真实可拧动的 3D 金属旋钮** + **带半透明活动挡板的出蛋口** + **3 枚实体 LED 状态灯（`● ● ●`）** + **连签计数牌（`STREAK DAY 01`）**。
- **毫秒级四段物理演出**：
  1. `0ms – 650ms`：点击/拖拽拧动旋钮 `360°`（带 3 段棘轮音效），球舱内 10 颗胶囊物理翻滚碰撞；
  2. `650ms – 1050ms`：1 颗胶囊沿滑道下坠，**物理顶开透明挡板**滚入托盘微震停稳；
  3. 点击落出的胶囊：`0ms – 420ms` 胶囊飞升至视觉焦点裸眼 3D 放大，上下半壳沿中缝反旋 `±24°` 咔嗒弹开，触发 `burstOverpaint` 全屏涂鸦粒子爆裂；
  4. `420ms+`：弹出实体质感微资产卡（可直接复制的去 AI 味 Prompt / 免费神器 / 极客技巧，严禁空洞鸡汤），自动飞入底部 `localStorage` **本地收藏屉**随时回看与一键复制。

---

## 四、设计 Skill 借力、三阶段交付与一票否决验收门禁

### 1. 借力成熟设计规范（严禁闭门造车）
动工前按需精读 `MengTo/Skills`（`ui/black-liquid-glass`、`Gradient Border Flashlight`、`3D Feature Objects`、`Project Scan UI`）与 `ui-ux-pro-max-skill` / `impeccable`，禁止凭空手搓廉价灰框。

### 2. 分 3 阶段交付（每阶段必须先交实机截图与构建结果，获批后再进下一阶段）
- **阶段一**：删除/归档旧 `V1.1_UPGRADE_SPEC.md` → 安装 `three`、`@types/three`、`gsap` 并配好分包 → 交付 **反极简基座 + `OverpaintTrailCanvas` + `OpticalCubeCanvas` + `/apis/`（透明 3D 滚筒 + 异形破框长按拖拽重涂 + 配置面板）+ `GachaponMachineCanvas`（四段演出 + 收藏屉）**。
- **阶段二**：彻底清除 `6-LAYER STACK` → 交付 **`/packs/`（独立 16:9 卡带封面 + 文件树与命令生成器）** 与 **`/kits/`（3D 盲盒 + 撕封条前后对比台）**。
- **阶段三**：改造 `scripts/fetch_github_digest.py` → 交付 **`/digest/` + `/playbooks/` + `/studio/`** → 执行全量门禁校验。

### 3. 交付前强制终端门禁与一票否决项
必须全部零报错通过：
```bash
npm run package-kits
npx tsc --noEmit
npm run build
python3 -B -m unittest discover -s tests -v
```
一票否决自检：① 玻璃外壳必须有清晰弧面高光与边缘轮廓光；② 滚筒点第一下必须异形破框且支持长按拖拽拉出涂鸦重涂拖尾；③ 扭蛋机必须完整跑通四段物理演出；④ 全站零 `6-LAYER STACK` 复用线框、零模板套话；⑤ 桌面端（1440px）与移动端（390px）零横滚裁切、EN/ZH 零串台、`three` 独立分包生效。
