# SkillCube / 格物 · V2 阶段一

Codex 主导。基线 bdfc044。用户要求先验收阶段一，未经确认不进入二、三阶段。旧约束及交接文档已移到 docs/archive，不再生效。

- 依据 [总书](docs/SkillCube_V2_Codex_Master_Blueprint.md)、[光影](docs/ART_AND_LIGHTING_BIBLE.md)，[整合版](docs/SkillCube_V2_Codex_All_In_One.md) 补充演出时序。保留离线静态构建。
- 已复核本机原有的 Three.js r188、类型包及前一版三套场景。已安装 GSAP，Anton 标题字体本地打包。
- 接续顺序为公共摄影棚与重涂、魔方、API 转筒、扭蛋机、Edge 双语实机验收。先检查 git status 和本文件末尾进度。

## 第一阶段施工进度
- 摄影棚与笔触已接入。见 src/components/three/studio.ts、src/components/fx/。应用静音切换与弹簧拖动共用这组接口。
- OpticalCubeCanvas 已接入首页，保留六面惯性导航，增加六组微缩装置。待复核纹理与手势。
- API 滚筒已接入三轨、异形徽章和配置面板。src/data/profiles.ts 管理各家模板，仅本地复制，不需要服务端或实际密钥。
- 正在替换旧扭蛋机和进行浏览器验收，结论以本文末尾为准。

## 扭蛋装置已接入
- DailyCapsule 负责本地抽取状态与抽屉，three/machine.ts、chamber.ts 和 GachaponMachineCanvas.tsx 分别负责机身、碰撞和控制。使用应用内几何与材质，未连接 Tripo。
- 首轮画面校正调低了玻璃环境反射，增加曲面印刷层。已核对滚筒方向、修复重名，TypeScript 初检通过。scripts/acceptance-v2.cjs 使用 Edge 和 playwright-core 复验。截图待查。

## 滚筒精修
- 17 个厂商主题配置见 src/components/three/palettes.ts。foil.ts 绘制曲面铭牌，包括金属纹、标记、序列、字形和高光。英文用 Orbitron、Bungee、Black Ops One、Anton，中文用站酷庆科黄油体，字体均随站点分发。
- TransparentDrumCanvas 的刻度与滚花用 InstancedMesh。Badge 用多材质挤出与轨道细节。切换轨道后需等字体就绪再检查纹理，核对中心铭牌、右侧厂商名、复制示例。
- scripts/inspect-plates.cjs 首轮完成 30 个位置，14 个英文、16 个中文。实拍索引在 docs/acceptance/v2-1/README.md。不同轨道会复用同一厂商。
- 由 Codex 主导画面设计、集成和验收。DeepSeek Flash 参与模型与交互实现、修正和测试，Astra 参与浏览器回归脚本。AgentHub 部分任务触及输出上限，已拆小并用独立本地进程重试，不需要改全局服务。

## 2026-12-29 独立复验与接手入口
最新已完成/待完成、复跑记录及后续任务详见 [ANTIGRAVITY_NEXT_STEPS.md](ANTIGRAVITY_NEXT_STEPS.md)。本次阶段一关键功能复验通过，阶段二、三未宣称完成。
