# SkillCube / 格物 V2 — 反重力接手说明（2026-12-29）

## 0. 接手入口与范围
- 项目仓库：https://github.com/wenerque-beep/skillcube
- 此次交接分支：`handoff/skillcube-v2-20261229`（独立工作分支；主分支与线上部署不覆盖）。
- 原施工基线 `bdfc044`；远端主分支的新一笔 `8a7566d` 只有每日情报与扭蛋池数据更新，接手时保留。
- 权威规格依次读 [V2 总体策划](docs/SkillCube_V2_Codex_Master_Blueprint.md)、[V2 整合版执行细则](docs/SkillCube_V2_Codex_All_In_One.md)、[美术光影规范](docs/ART_AND_LIGHTING_BIBLE.md)。V1.1 原要求已保存于 `docs/archive/`，不再作为当前验收规格。[旧交接日志](ANTIGRAVITY_HANDOFF.md) 保留历史。
- 用户的原始产品约束：国内版面对普通人，国外版偏独立开发者；不注册、无后端，不用站内付费模型；六面可玩交互与可选择颜色、可搜索可分类、确实能复制/下载的实战资源，国内保留成品包/定制外链。中文品牌目前代码为“格物”，此前“天问”等是候选，不擅自重命名。当前 V2 总书已允许 Three.js，不能擅自恢复早期禁止 WebGL 的旧约束。

## 1. 已实现（只认当前代码与复跑结果）
| 模块 | 状态与入口 |
|---|---|
| 双品牌与全局底座 | `src/App.tsx`、`src/skins.css`、`src/foundry.css`。EN SkillCube/dark-foundry、ZH 格物/daylight-zine，URL lang、本地语言记忆，六个独立路由和快捷导航；基础皮肤已接入。 |
| 3D 摄影棚、降级 | `src/components/three/studio.ts`、`StageBoundary.tsx`、`vite.config.ts`，Three/GSAP 独立 chunk、lazy、PBR/IBL 摄影棚和降级结构；完整低性能设备及 WebGL-disabled 降级仍待专测。 |
| 首页玻璃魔方 | `OpticalCubeCanvas.tsx`，六种面内微缩装置、自由旋转、惯性和面悬停/点击。首页桌面实际 WebGL 通过；还需真正逐面点选、双击/两段跳转与触屏测试及人工视觉评审。 |
| 重涂拖尾 | `src/components/fx/OverpaintTrailCanvas.tsx`、`sling.ts`，速度笔触、飞溅及弹簧回弹；实际 pointer 手势复测。 |
| API 滚筒 | `Apis.tsx`、`TransparentDrumCanvas.tsx`、`Badge.tsx`、`foil.ts`、`palettes.ts`、`src/data/profiles.ts`，三轨选型/曲面铭牌/异形破框甩动/再点击配置，.env 和 curl 本地复制；模板及免费额度没有真实厂商联网调用验证，必须另做官方文档核查。 |
| 扭蛋 | `DailyCapsule.tsx`、`GachaponMachineCanvas.tsx`、`machine.ts`、`chamber.ts`；旋钮、球舱、出蛋、开壳、重涂、收藏屉和一天 3 次限额；刷新保状态。当前是浏览器静态本地体验，不涉付费/抽奖真钱。 |
| 两个实际免费包 | `kits/everyday-suite`、`kits/wechat-baijiahao-writer`，`scripts/package-kits.mjs` 生成下载 ZIP，归档一致性测试已存在。 |
| 其他五面基础设施 | Packs/Kits/Digest/Playbooks/Studio 有旧实现；不能把旧页面存在误判为 V2 阶段二、三完成。 |

## 2. 回归与未验收
本轮 Windows 11、Node 24.15.0、Edge 143.0.3650.96，浏览器 ANGLE Intel UHD。以下实测以复跑完成为准，非宣称所有硬件 60fps。
- `npm run package-kits`：两个 ZIP 13239/4616 字节（跨平台打包可因换行变化）。
- `npx --no-install tsc --noEmit`：通过；`npm run build`：通过；`py -3 -B -m unittest discover -s tests -v`：5/5。
- 生产构建独立 `optics`（Three，约625.13 kB / gzip159.71 kB）及 `motion`（GSAP，约69.97 kB）；中文黄油体字体约1.75 MB，后续测首屏和按需加载。
- `node scripts/gestures-v2.cjs`：真指针甩动、真实旋钮/掉球拖放与开壳，ink 49→55→56，burst 1→2；实际静态滚筒 rAF 57.7 fps、甩动 60.0 fps（该机器短样本，非整个站性能保证）。
- `node scripts/acceptance-v2.cjs`：18/18 截图、0 失败；EN/ZH 1440×960 与 390×844 窄屏所测首页/滚筒/弹窗无横向溢出，复制 env/curl、三轨切换、每日三次、刷新保留限额。390px 是桌面 Edge 模拟视口，不等于 Android 真机触控。
- `node scripts/inspect-plates.cjs`：30/30 铭牌实拍、0 错误（见实拍索引 [docs/acceptance/v2-1/README.md](docs/acceptance/v2-1/README.md) 与 `plates/errors.json`）。
- 未验收：真正手机触控性能、WebGL 不可用/恢复与 reduced-motion、键盘焦点、魔方全六面实际手势、长时泄漏/内存、所有 30 配置调用真实有效性与当前额度、全六面两语合规、完整视觉艺术质量。人工抽看本次生成的中文首页、英文破框和中文窄屏扭蛋机：玻璃魔方、撞色破框与双皮肤确有区别；中文首页仍比较空、魔方高光偏白，后续打磨层次和命名/大众交互入口，不能当成最终美术审定。当前验收只覆盖阶段一关键路径，不等于全站完工。不得伪造截图和 FPS。

## 3. 反重力下一步（顺序与验收）
**P0：阶段一人工视觉及真机闭环**（保留现有能跑的核心，不再重搭项目）
1. 按实拍索引逐图核对光学玻璃、机身金属材质、所有皮肤可读性、铭牌、三态破框、开壳瞬间。先用本地已有 PBR/几何；避免大范围引入重模型。中文默认不应是通用科技黑色 UI。
2. 补测六面单击聚焦/再次进入、路由返回、明确移动触屏和键盘导航，独立 WebGL 降级、浏览器缩放、低端设备及长时资源释放。当前 StageBoundary 的全局 stagefailed 事件需确认是否让无关玩具也降级；若有影响按源实例隔离。
3. 查所有 API 选型/模型 ID、base URL、协议、额度和中文直连/官方链接。依据官方文档验证每一类模板，保留“未验证/无公开额度”；只检验语法与可访问文档，不提交付费 API、真实 key 或用户数据。不要把现有示例当实机 API 成功。
4. 用户要求可自由选择配色：不是把品牌红线混掉，新增站内安全调色/预设和本地保留，默认双品牌主题保持。
5. 交一次 EN/ZH 桌面与手机截图、真交互测试证据、清晰差异单；如用户确认美术继续进入 P1。

**P1：阶段二 Packs、Kits 与全站检索（核心产品）**
- `src/components/faces/Packs.tsx` 已确定仍存在 `LayerCoverSvg` 与 `6-LAYER STACK`；替换为每包独立的 16:9 真实功能卡带封面，保既有两个正确 ZIP、下载、类别/路线图状态。装入/退卡动效、真实包文件树与可阅读文件内容（生成静态 manifest/预览，不在用户浏览器执行 ZIP 脚本）。客户端 × OS × 目标包命令实际基于目录/原 README，复制并离线验证路径、归档和命令。
- `Kits.tsx` 有基础 CSS 盒与 `BoxEmblem` 变体，未完整满足实体收藏盒、撕封、Before/After、4 步实际工作流要求。新增真实输入→输出示例、站外购买/定制说明、可复制/下载；不启用假支付、不承诺收益，未知价格/链接保持未配置标记。
- 现有 Packs 的筛选不是全站搜索。构建静态搜索索引（中英标题、描述、标签/分类、模块路径、资源类型），支持搜索、分类交集、空结果、键盘、移动端；限定 EN/ZH 展示数据，搜索结果可直接进入对应资源/板块。没有注册/搜索服务器；本地收藏可选。
- 第三方资源：必须保真实许可证与出处、实际下载可用性。品牌命名/商业链接以用户后续确认和真实配置为准。

**P2：阶段三 Digest / Playbooks / Studio**
- `scripts/fetch_github_digest.py` 仍有 `项目聚焦…最近一次推送…` 硬编码复读句（当前约第88行），必须删除。取真实项目描述、license、源链接/标签、明确不确定，保既有合规过滤和现存 GitHub Actions 日更；离线 fixture 验证。Digest 新旧资料及今日/上月真实归档，物理撕页、分类、clone 复制并可核 URL。
- `Playbooks.tsx` 当前主要是静态 setupCommands 和平台清单，做真正基于 OS/客户端/目标包的命令积木与实时可复制结果，ZH 的实际合规勾选/进度、EN 不串台；验证 Windows PowerShell 与 macOS/Linux 语法，严禁代审/绕过。
- `Studio.tsx` 当前基础展示和外链，增加真实交付结构展开、三步可交互需求拨钮→结构化可复制摘要；国内成品包/定制站外入口与海外规范分离，默认不配置付款、注册或 API key 输入。
- 全部阶段最终：静态无服务端部署、独立 Three chunk、六路由可直接进/回、EN/ZH 合规及移动横向溢出检查、真实内容示例、ZIP 源一致，减少无效占位与模板套话。把真实测试、失败项及截图放进 `docs/acceptance/`，再独立提交；未经确认不要直接推生产 main 或修改站点配置。

## 4. 运行方式
```powershell
npm ci
npm run build
py -3 -B -m unittest discover -s tests -v
node scripts/gestures-v2.cjs
node scripts/acceptance-v2.cjs
node scripts/inspect-plates.cjs
npm run dev
```
脚本使用本地 Edge（playwright-core），三个脚本各自启动 Vite preview 的 4181/4179/4182 端口并关闭资源；Linux 可使用对应 Python3 与安装的合法 Chromium/Edge，按需让测试程序参数化。勿依赖原 Codex 临时目录、私有模型 API、Node_modules 或 dist。生产构建可重新生成，不提交密钥、构建目录和依赖。


## 5. 最终交接分支复验
合并远端 8a7566d 的两份日更数据后，复跑 npm run build、5/5 Python 单测及新增 npm run test:stage1 全部退出码 0；末次滚筒 58.9 fps、拖动 59.6 fps；手势 ink 49/55/56、burst 1/2；18/18 双语场景截图、0 错误，30/30 铭牌、0 错误。截图为此次最终复跑生成。完整命令 npm run test:stage1 可顺序执行三个浏览器测试，前提先 npm run build。
