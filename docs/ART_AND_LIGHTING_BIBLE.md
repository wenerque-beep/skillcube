# SkillCube / 格物 — V2.0 美术、光影与动态重涂工程圣经 (`ART_AND_LIGHTING_BIBLE.md`)

> **核心宣言（致反重力与 Codex）**：本项目**不是**为了迎合流量模板的极简 SaaS，也**不是**冷冰冰的“苹果/MUJI 极简白框”。它的灵魂是**「零理解门槛的个人主义艺术玩具箱」**——上手“点点点、拽拽拽”一秒懂怎么用，但视觉基座足够复杂厚重、动效张力极强、每一处交互都有让人上瘾的物理反馈与**涂鸦重涂（Overpaint）艺术质感**。

---

## 一、审美总纲：反对极简空壳，拥抱「复杂基座 × 强动效 × 涂鸦重涂」

| 维度 | `格物`（ZH · `daylight-zine` 日光潮流画册 × 厚涂重涂） | `SkillCube`（EN · `dark-foundry` 深色光学机能 × 荧光重涂） |
|---|---|---|
| **气质定位** | 零门槛、好玩、强烈个人艺术主张；像一本能上手拆装的精密潮流艺术装置 | 精密暗色光学实验室撞上街头涂鸦张力；像一台会呼吸的未来机能玩具 |
| **基座复杂度（拒绝白纸/黑板）** | 暖纸感底 `#ECECE6` + 精密工程十字准星、微网格刻度、印刷半调网点纹、金属铆钉与蚀刻标牌 | 深渊蓝黑 `#070A10` + 光学坐标标尺、暗部折射网格、电路蚀刻线、微弱环境扫描光 |
| **重涂撞色体系** | 青瓷 `#166956` · 朱砂红 `#E0452C` · 暖琥珀 `#DF8B26` · 炭墨 `#141817` | 光学青 `#22D3EE` · 酸性荧光绿 `#A3E635` · 涂鸦品红 `#F43F5E` · 钛白 `#F8FAFC` |
| **形态铁律（去方框化）** | **严禁把核心交互做成平庸的圆角矩形卡片**！浮现主体必须是异形 3D 雕塑徽标 + 错位张力大字 + 手绘重涂笔触/贴纸层 | 同左；严禁出现中文电商词、二维码、人民币、blog/agency 字样 |
| **一票否决禁区** | 严禁“1px 灰框 + 大片死白留白”的 AI 模板味、严禁幼稚低龄卡通、严禁无关风景壁纸/钢笔插画 | 严禁廉价网页塑料光影、严禁静态死板弹窗 |

---

## 二、动效与涂鸦重涂规范（Motion-First & Overpaint Trails）

动效不是锦上添花的装饰，而是本网站的核心玩法本身，必须落地以下 **4 条硬机制**：

1. **去方框异形破框（Anti-Box Breakout）**：
   - 以 `/apis/` 滚筒为例：第一下点击焦点项时，弹出的**绝不是一个方方正正的卡片**，而是由**独立 3D 雕塑徽标 + 倾斜错位大号字体 + 背后斜切重涂笔触/胶带贴纸**组成的异形动态视效体，直接突破透明圆筒边界悬浮在空中（严禁被 `overflow: hidden` 裁切）。
2. **长按拖拽与弹性甩动（Grab, Drag & Spring Sling）**：
   - 所有浮现的 3D 主体（滚筒浮现的品牌铭牌、落出的扭蛋、抽出的工具盒）都必须支持**长按鼠标/手指直接拽着移动与甩动**；
   - 拖动时基于速度矢量 `(vx, vy)` 实时计算**动态倾斜角 + 挤压拉伸（Squash & Stretch）**；松手后按物理弹簧（`stiffness: 210, damping: 18`）带轻微过冲回弹归位。
3. **涂鸦重涂与动态拖尾（Graffiti Overpaint & Afterimage Trails）**：
   - 在长按拖拽、高速转筒、拧动扭蛋或切面时，在顶层透明 `<canvas>`（或 Three.js Trail Shader）上实时绘制**多层涂鸦重涂拖尾**：
     - 主层：带笔刷粗糙边缘与速度粗细变化的**厚涂/喷漆笔触带**（朱砂/青瓷/荧光青撞色）；
     - 辅层：2–3 个错位半透明**残影重影（Chromatic Ghosting）** + 细碎飞溅颜料点（Splatter Particles）；
     - 停手后拖尾以 `0.86` 衰减率自然收束消散，绝不脏屏卡顿。
4. **零学习门槛的直觉反馈**：
   - 任何可拽、可拧、可点的部件必须有微弱的呼吸/待机动态与指针变化（`grab` / `grabbing`），配克制的 Web Audio 机械棘轮/咔嗒音效（右上角可一键静音），用户不需要看说明书，“点点点、拽拽拽”就全明白。

---

## 三、Three.js 摄影棚光影与 PBR 材质硬参数（彻底告别塑料平光）

所有核心 3D 画布（魔方、透明滚筒、机械扭蛋机）均放开 **Three.js（按需 `React.lazy` 懒加载）**，并强制锁死以下光影管线：

### 1. 渲染器与环境反射（IBL）
```ts
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = skin === 'daylight-zine' ? 1.1 : 1.26;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
// 必须加载 RoomEnvironment 作为 scene.environment，杜绝玻璃发灰发死
```

### 2. 三点摄影棚布光坐标
| 灯光角色 | 坐标 `(x, y, z)` | `daylight-zine`（格物日光） | `dark-foundry`（SkillCube 暗玻） | 目的 |
|---|---|---|---|---|
| **主柔光 Key** | `(4.5, 6.2, 5.5)` | `#FFF9EE` / 强度 `2.5` | `#E0F2FE` / 强度 `2.9` | 立体明暗交界线 |
| **补光 Fill** | `(-5.0, 2.0, 4.0)` | `#E5F3EE` / 强度 `1.15` | `#818CF8` / 强度 `0.95` | 提亮暗部细节 |
| **轮廓背光 Rim** | `(0.0, 4.0, -5.5)` | `#FFFFFF` / 强度 `1.9` | `#22D3EE` / 强度 `2.6` | 勾出透明圆筒与球舱的锐利高光边缘 |

### 3. PBR 材质预设
- **高透光学外壳（滚筒/扭蛋球舱/魔方外壳）**：`MeshPhysicalMaterial({ transmission: 0.92, ior: 1.48, thickness: 0.65, roughness: 0.06, clearcoat: 1.0, clearcoatRoughness: 0.05, envMapIntensity: 1.45 })`
- **拉丝阳极氧化金属（端盖/旋钮/标尺环）**：`metalness: 0.86, roughness: 0.28, clearcoat: 0.35`
- **双色烤漆扭蛋胶囊**：`roughness: 0.14, clearcoat: 1.0`，高饱和撞色上半壳 + 珠光白下半壳。

---

## 四、给反重力与 Codex 的极简分工口令

- **给反重力（Antigravity）**：严格按本文档第二、三章，用 Three.js + 顶层 `<canvas>` 重涂拖尾引擎重做 `OpticalCubeCanvas`、`TransparentDrumCanvas`（含异形破框 + 长按拖拽甩动 + 涂鸦重涂拖尾）与 `GachaponMachineCanvas`（拧旋钮 → 翻滚 → 顶开挡板落蛋 → 拧开爆涂鸦微光）。先交日光/暗玻双图 + 拖拽拖尾动效验收。
- **给 Codex**：不动 `src/components/three/` 渲染细节；专攻 Vite + Three.js 懒加载分包、替换 `scripts/fetch_github_digest.py` 的硬编码复读机文案、补齐 6 大板块的真实 Build 感（Packs 文件树与命令生成器、Kits 前后对比、APIs `.env`/`curl` 复制、Digest 一键 clone、Playbooks 命令拼装器、Studio 需求生成器、扭蛋 `localStorage` 收藏屉）并跑通 `tsc` + `build` + `unittest`。