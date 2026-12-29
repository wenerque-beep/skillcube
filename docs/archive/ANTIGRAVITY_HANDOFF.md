# SkillCube / 格物 · Antigravity 接手清单

**当前状态：用户已恢复施工，Codex 主导。下方续写记录优先于交接时的历史快照。** 这份文件供 Codex 额度不足、会话中断或用户指定交接时使用。看到文件不代表已经接单。接手人请在下方记录进度。

## 从这里开始

1. 打开本机 **E:\skillcube\repo**。确认远端为 [wenerque-beep/skillcube](https://github.com/wenerque-beep/skillcube)，记录时 main 的基线为 71a94ef。先看 git status -sb 和 git diff，并检查未跟踪文件。前一轮实现和中断中的美术修改都在本机工作树，新克隆的远端缺少这些修改。保留工作树，勿执行 reset、clean 或整仓覆盖。
2. 逐条读用户的[严格美术与交互施工规范](docs/V1.1_ART_INTERACTION_SPEC.md)。这是八个模块的验收依据，尺寸、动效、状态、禁项以原文为准。[原 V1.1 规范](docs/V1.1_UPGRADE_SPEC.md)补充路由、功能与品牌隔离，具体美术参数冲突时按新规范。
3. 用户已经否决风景背景、星空雪山、水墨、钢笔和无关插图。保留影棚素底，只用 CSS 3D、SVG、变量光影构造实体。不要调用生图工具补素材，不引入 Three.js、WebGL、GSAP。中文要成熟、克制。不要虚构数据、网址、平台门槛或合作关系。

## 交接边界（历史快照）

- 上一轮功能基线已跑通双品牌、六路由、双 ZIP、摘要和胶囊池更新。保留 /、?lang=en|zh、?face=<id>、旧 ?face=skills、浏览器前进后退和 public/_redirects。页面入口是 src/App.tsx 和 src/components/FacePage.tsx，六页在 src/components/faces/。
- 用户叫停前已部分改动 App、CubeScene、Capsule、皮肤和品牌图标，样式与组件尚未配齐。**中断后未构建或验收**。旧版 5 个离线测试和 Edge 冒烟通过，不能当作当前版本通过。dist 也不代表当前源码。
- 保留 scripts/package-kits.mjs、scripts/fetch_github_digest.py、.github/workflows/daily-digest.yml 及真实下载包。当前胶囊池有 18 项，快照更新后数量可能变化。保留 tests/test_release.py 和 tests/test_v11.py。

## 实施顺序与未完成任务

以下清单是工作索引，逐项细节见规范相应章节。每项完成后再勾选并填写证据。

- [x] **§0 先清理并恢复可验收基线。** 仅移除本轮生成的 public/art/night.webp、dawn.webp、suite.webp、writer.webp 及引用。src/skins.css 仍用 --scene 引用背景。检查 src/index.css、src/views.css、src/main.tsx 与 App 中 showroom、turn、reflection 的对应样式，消除旧星点、光轨、冲突变量。按原文落地十组双皮肤变量，检查根节点、品牌、文字对比度和焦点。先跑一遍基线命令。
- [x] **§1 魔方。** src/components/CubeScene.tsx、FaceArt.tsx。保留六面方位，补真实小内芯、联动接地投影、四角刻线、编号和真实数量。现有点击直接跳转，改为先转正 520ms 再进入，处理连续点击、拖动取消、松手衰减、1.8s 空闲与减弱动态。检查手机端可见范围。
- [ ] **§8 扭蛋机。** 将 Capsule.tsx 及导入整理为 DailyCapsule.tsx，替换未完成的礼物图标和占位动画。按钮在语言钮左侧。实现玻璃仓、6–8 颗胶囊、350/250/280ms 三阶段和签卡。现用 skillcube:capsule:v1，按规范改为 skillcube_daily_draw_v1。建议仅在新键缺失时迁移当天旧记录，避免刷新白送次数。防连点、跨日、跨标签同步，减弱动态直出。签卡用途、标签需要同步扩展静态池和 Python 生成逻辑，保留旧数据兼容，同时更新 tests/test_v11.py 中的字段断言。
- [ ] **§2 Packs。** Packs.tsx、shelf.css。保留两个真实 ZIP，增分类、计数、16:9 六层几何封面、主推横幅、180px 边框高光与四区详情。目录来自 kits/。实测栏明确待发布，两张路线图卡禁用下载。
- [ ] **§3 Kits。** Kits.tsx。做玻璃搁板、196×264 盒体、22px 书脊、聚焦抽出、手机吸附。英文仅 PR Review 和 Release Handoff。中文原创与第三方分排，外链槽、免责声明，无站内结算。
- [ ] **§4 APIs。** Apis.tsx、drum.css。已有三轨和基础转动。补滑块、端盖刻度、取景框、118px 铭牌、半径公式与少于五张时的特例、滚轮隔离、拖动吸附、联动详情，手机断点改为小于 768px。保留上下键和按钮，防背面穿透。
- [ ] **§5 Digest。** Digest.tsx、src/types/index.ts。补撕页日历、月份切换、时间轴和空态。当前只维护单日快照，月归档需同时考虑脚本与工作流的提交范围。没有历史时显示暂无记录，stars 为 null 时不造数字，示例醒目标注，仅链接 GitHub。
- [ ] **§6 Playbooks。** Playbooks.tsx、Shared.tsx、src/data/content.ts。补错落索引、220ms 抽卡、命令槽和 1.6s 复制反馈。中文五个平台逐项按规范列门槛、三条审核要点、模板与入口。未核实项标待填，不捏造代提交能力。
- [ ] **§7 Studio。** Studio.tsx。补双样板框、四铆钉铭牌。英文只列协作、仓库和待实现的评测路线图。中文列两档范围、接与不接、飞书与二维码槽。发布状态与实际链接须核对。

## 每个模块的验收与续写

在仓库根目录按规范运行

~~~sh
npm run package-kits && npx tsc --noEmit && npm run build && python3 -B -m unittest discover -s tests -v
~~~

本机 Windows 的 python 可能指向应用别名。如 python3 不可用，最后一条可用已确认存在的 E:\py312\python.exe -B -m unittest discover -s tests -v。记录实际运行命令、错误和退出码。

逐模块检查 EN / ZH × 1440px / 390px 四种组合，附截图位置、交互实测、键盘与减弱动态结果。检查横向溢出、穿模、对比度、滚轮隔离与品牌内容隔离。构建通过不等于视觉通过。未测试项保持未勾选。

| 接手人 | 最近完成 | 下一步 | 验收证据或阻塞 |
| --- | --- | --- | --- |
| Codex | 将用户原文与交接记录放入本机仓库 | 用户恢复后从 §0 开始 | 新规范尚未实施，未进行新一轮验收 |

## 本轮续写

每行“构建、单测”对应上文完整命令，当前 Windows 使用 E:/py312/python.exe 代替 WindowsApps 的 python3 别名。截图与临时浏览器脚本位于 C:/Users/admin/AppData/Local/Temp/sc11-f591c795328f42a39bde869e7b2f53a2，390px 开启减弱动态，1440px 常规动态。自动检查与人工最终审美验收分开记录。

| 执行人 | 本次完成 | 接下来 | 检查 |
| --- | --- | --- | --- |

| Codex | §0 已清除四张图和背景引用，换为双皮肤影棚素底、边框与模糊变量 | §1 光学魔方 | 构建、单测、Edge 双语 1440/390 自动检查通过，截图 qa/0-* |

| Codex | §1 六面玻璃壳、0.42 S 内芯、联动投影与转正后进入，实测切换工具包并进入 | §8 每日扭蛋 | 构建、单测、Edge 双语 1440/390 自动检查通过，截图 qa/1-* |
