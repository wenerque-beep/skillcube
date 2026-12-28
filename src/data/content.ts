import { BookOpen, CodeXml, Layers3, Newspaper, Package, WandSparkles } from 'lucide-react'
import type {
  ApiProviderEntry,
  ApiTrackId,
  Face,
  GiscusConfig,
  Lang,
  Localized,
  PackItem,
  PlatformCard,
  Provider,
  SetupCommand
} from '../types'

const t = (en: string, zh = en): Localized => ({ en, zh })
const email = 'hello@skillcube.dev'
const kitName = 'everyday-suite'
const archive = kitName + '.zip'
const zhKitName = 'wechat-baijiahao-writer'
const zhArchive = zhKitName + '.zip'

const giscus: GiscusConfig = {
  enabled: false,
  repo: 'wenerque-beep/skillcube',
  repoId: '',
  category: 'General',
  categoryId: '',
  mapping: 'pathname',
  strict: '0',
  reactionsEnabled: '1',
  emitMetadata: '0',
  inputPosition: 'top',
  lang: { en: 'en', zh: 'zh-CN' }
}

export const SITE_CONFIG = {
  name: 'SkillCube',
  email,
  repo: 'https://github.com/wenerque-beep/skillcube',
  repoBase: 'https://github.com/',
  repoReady: true,
  inquiry:
    'mailto:' +
    email +
    '?subject=SkillCube%20collaboration&body=Skill%20or%20workflow%3A%0AUse%20case%3A%0ARepo%20or%20spec%20link%3A',
  digest: '/data/daily-digest.json',
  giscus,
  kit: {
    name: kitName,
    download: '/downloads/' + archive,
    zhName: zhKitName,
    zhDownload: '/downloads/' + zhArchive,
    snippet: 'mkdir -p .claude/skills && unzip -n ' + archive + ' -d .claude/skills/',
    compatibility: [t('WorkBuddy'), t('Claude Code'), t('Codex'), t('OpenCode')]
  },
  languages: { en: 'EN', zh: '中文' },
  faces: [
    { id: 'packs', label: t('Packs', '技能包'), short: t('Skill Packs', '技能包'), title: t('Skill Packs', '开源技能包'), accent: '#71e7ff', Icon: Layers3 },
    { id: 'kits', label: t('Kits', '工具包'), short: t('Workflow Kits', '原创工具包'), title: t('Workflow Kits', '工作流工具包'), accent: '#b9a1ff', Icon: Package },
    { id: 'apis', label: t('APIs', '接口'), short: t('AI APIs', '模型接口'), title: t('API Directory & Pricing', '模型接口与免费额度'), accent: '#ffbc79', Icon: CodeXml },
    { id: 'digest', label: t('Digest', '速报'), short: t('Daily Digest', '每日速报'), title: t('Open-Source Digest', '每日 GitHub AI 开源速报'), accent: '#ff91bc', Icon: Newspaper },
    { id: 'playbooks', label: t('Playbooks', '指南'), short: t('Playbooks', '场景指南'), title: t('Playbooks & Setup', '实战指南与接入'), accent: '#80baff', Icon: BookOpen },
    { id: 'studio', label: t('Studio', '定制'), short: t('Open Studio', '工具定制'), title: t('Open-Source Studio & Roadmap', '样板与协作范围'), accent: '#d6ed83', Icon: WandSparkles }
  ] satisfies Face[],
  ui: {
    heading: t('AI Skills & ', 'AI 技能与'),
    emphasis: t('Workflows', '工作流'),
    tagline: t('Open-source skill packs, workflow kits, and API references for AI agents.', '开源智能体技能包、实用工具与模型接口索引。'),
    hint: t('Drag to rotate  ·  Select a face to explore', '拖动旋转  ·  点击任意一面探索'),
    reset: t('Reset view', '重置视角'),
    choose: t('Explore a face', '选择探索页面'),
    lang: t('Language', '语言'),
    close: t('Close details', '关闭详情'),
    back: t('Previous face', '上一面'),
    next: t('Next face', '下一面'),
    download: t('Download ZIP', '下载 ZIP'),
    copy: t('Copy', '复制'),
    copied: t('Copied', '已复制'),
    manual: t('Select the text and copy it manually.', '请选中文本并手动复制。'),
    soon: t('Coming soon', '即将推出'),
    pending: t('Pending link', '待填入真实链接'),
    github: t('GitHub'),
    all: t('All', '全部')
  }
}
export const { faces, ui, kit } = SITE_CONFIG

export const packs = {
  copy: {
    title: t('Skill Packs', '开源技能包'),
    featured: t('Featured pack', '主推整合包'),
    list: t('Available packs', '全部可下载包'),
    download: t('Download ZIP', '下载 ZIP'),
    details: t('View details', '查看详情'),
    ready: t('Ready to use', '可下载'),
    soon: t('Coming soon', '即将推出'),
    roadmap: t('Roadmap', '路线图'),
    showcase: t('A / B / C / D comparison', 'A / B / C / D 对照实测位'),
    empty: t('Benchmark data pending', '实测数据待发布'),
    modules: t('Included files', '内含模块'),
    tree: t('File tree', '文件清单预览'),
    arch: t('6-layer architecture', '6 层架构可视化'),
    install: t('Quick install', '可复制安装命令'),
    evalNote: t(
      'No synthetic scores or fake percentages. Real run outputs will appear here once test runs are published.',
      '不编造百分比或虚构分数；真实输入输出对比将在实测完成后公开。'
    ),
    filters: [
      { id: 'all', label: t('All', '全部') },
      { id: 'everyday', label: t('Everyday', '日常效率') },
      { id: 'social', label: t('Social Media', '自媒体') },
      { id: 'office', label: t('Office', '办公') },
      { id: 'roadmap', label: t('Roadmap', '路线图') }
    ],
    layers: [
      { id: 'L1', name: t('Orchestrator', '总控层'), role: t('SKILL.md routing', 'SKILL.md 总控调度') },
      { id: 'L2', name: t('Skills', '技能层'), role: t('Focused modules', '垂直场景模块') },
      { id: 'L3', name: t('Templates', '模板层'), role: t('Reusable output formats', '可复用输出模板') },
      { id: 'L4', name: t('QA Gate', '审查层'), role: t('Pre-delivery checklist', '交付前核验清单') },
      { id: 'L5', name: t('State', '状态层'), role: t('Brief & task context', '任务单与状态追踪') },
      { id: 'L6', name: t('Tiers', '适配档位'), role: t('Lite / Standard setups', 'Lite / Standard 档位') }
    ],
    evalCols: [
      { code: 'A', label: t('Raw Model', '裸模型'), desc: t('Zero instructions, default output', '无技能指令，默认输出') },
      { code: 'B', label: t('Single Skill', '单 Skill'), desc: t('One standalone prompt file', '单一独立技能文件') },
      { code: 'C', label: t('Ad-hoc Mix', '散装拼凑'), desc: t('Unaligned mixed templates', '多份模板临时拼凑') },
      { code: 'D', label: t('Modpack', '整合包'), desc: t('Layered routing + QA gate', '分层调度 + 审查闭环') }
    ]
  },
  items: [
    {
      id: 'everyday-suite',
      code: 'PACK 001',
      category: 'everyday',
      featured: true,
      file: 'everyday-suite.zip',
      version: 'v1.0.0',
      href: '/downloads/everyday-suite.zip',
      title: t('Everyday Suite', '日常办公与写作套件'),
      summary: t(
        'Clean-room 6-layer skill pack covering drafting, weekly reports, document extraction, clear rewriting, and QA gates.',
        '干净原创的 6 层整合包，覆盖图文初稿、办公周报、文档提取、清晰改写与交付自检。'
      ),
      tags: {
        en: ['Everyday', 'Office', 'Writing', 'QA Gate'],
        zh: ['日常效率', '办公提效', '清晰写作', '交付自检']
      },
      tiers: ['Lite', 'Standard'],
      modules: {
        en: ['01-social-media-writer.md', '02-office-efficiency.md', '03-doc-extractor.md', '04-clear-writing.md', 'checklists/qa-gate.md'],
        zh: ['图文草稿模块', '办公周报模板', '文档提取模块', '清晰写作规范', '交付自检清单']
      },
      tree: [
        'everyday-suite/',
        '├── SKILL.md',
        '├── README_QUICKSTART.md',
        '├── CHANGELOG.md',
        '├── checklists/',
        '│   └── qa-gate.md',
        '├── modules/',
        '│   ├── 01-social-media-writer.md',
        '│   ├── 02-office-efficiency.md',
        '│   ├── 03-doc-extractor.md',
        '│   └── 04-clear-writing.md',
        '├── state/',
        '│   └── task-brief-template.md',
        '└── templates/',
        '    ├── wechat-article.html',
        '    └── weekly-report.md'
      ],
      install: 'mkdir -p .claude/skills && unzip -n everyday-suite.zip -d .claude/skills/'
    },
    {
      id: 'wechat-baijiahao-writer',
      code: 'PACK 002',
      category: 'social',
      file: 'wechat-baijiahao-writer.zip',
      version: 'v1.0.0',
      href: '/downloads/wechat-baijiahao-writer.zip',
      title: t('Long-Form Article Writer', '公众号与百家号写作助手'),
      summary: t(
        'Turn a rough brief into a structured article draft with headline options, image prompts, and mobile-ready HTML.',
        '从选题提纲、标题备选、中文初稿到配图提示词，输出可直接粘贴进编辑器的移动端 HTML。'
      ),
      tags: {
        en: ['Long-form', 'HTML Output', 'Prompts'],
        zh: ['自媒体', '图文排版', '配图提示词']
      },
      tiers: ['Lite', 'Standard'],
      modules: {
        en: ['SKILL.md', 'README_QUICKSTART.md', 'template.html'],
        zh: ['SKILL.md', 'README_QUICKSTART.md', 'template.html']
      },
      tree: [
        'wechat-baijiahao-writer/',
        '├── SKILL.md',
        '├── README_QUICKSTART.md',
        '└── template.html'
      ],
      install: 'mkdir -p .claude/skills && unzip -n wechat-baijiahao-writer.zip -d .claude/skills/'
    }
  ] satisfies PackItem[],
  roadmap: [
    {
      id: 'writers-studio',
      code: 'ROADMAP 03',
      category: 'office' as const,
      title: t("Writer's Studio", '写作工作室'),
      note: t('Outline tracking, voice cards, and revision checklists.', '大纲追踪、文风卡与校对清单。'),
      tags: { en: ['Outlines', 'Editing'], zh: ['大纲追踪', '文风校对'] }
    },
    {
      id: 'creators-forge',
      code: 'ROADMAP 04',
      category: 'social' as const,
      title: t("Creator's Forge", '创作者工坊'),
      note: t('Shot lists, asset naming rules, and release handoffs.', '分镜清单、素材命名规范与发布交接。'),
      tags: { en: ['Storyboards', 'Assets'], zh: ['分镜清单', '素材交接'] }
    }
  ],
  slots: ['A', 'B', 'C', 'D'] as const
}

export const skills = {
  lead: t('Download a portable skill pack and load it into your preferred agent.', '下载技能包，在你常用的智能体或网页 AI 中使用。'),
  title: t('Everyday Suite', '公众号与百家号写作助手'),
  desc: t('A portable set of writing, extraction, and QA templates ready for local agent folders.', '从选题、标题、中文初稿到封面与插图提示词，最后生成可粘贴进编辑器的排版。'),
  install: t('Quick install · Claude Code', '快速安装 · Claude Code'),
  note: t('Place the ZIP in your project root and run in Bash. For other tools, extract it and follow README_QUICKSTART.md.', '将 ZIP 放到项目根目录，在 Bash 中执行。其他工具请解压后阅读 README_QUICKSTART.md。'),
  roadmap: t('Roadmap', '开发计划'),
  upcoming: [t("Writer's Studio", '写作工作室'), t("Creator's Forge", '创作者工坊')]
}

export const kits = {
  start: t('Everyday Suite starter kit', '免费入门包 · 立即试用'),
  description: t(
    'Download everyday-suite.zip with reusable drafting, weekly report, and QA checklist files.',
    '内含日常办公与写作套件及公众号/百家号排版模板，免登录直接下载试用。'
  ),
  en: {
    title: 'Developer workflow templates',
    notes: 'Release notes',
    items: [
      {
        title: 'Pull request review',
        tool: 'Claude Code',
        template:
          'Review the supplied diff against the issue. Map each requirement to a change and a test. List regressions by severity, cite file and line, and separate untested assumptions. End with the smallest reproducible check.',
        url: 'https://github.com/anthropics/claude-code/releases'
      },
      {
        title: 'Release handoff',
        tool: 'Codex',
        template:
          'Compare the two supplied tags. Group changes by user impact, include PR references, give migration examples for breaking changes, then provide a smoke test and a rollback checklist. Flag unknowns.',
        url: 'https://github.com/openai/codex/releases'
      }
    ]
  },
  zh: {
    title: '原创 Pro 工具包',
    items: [
      { title: '长图文选题与复盘包', desc: '选题库、访谈提纲、发布前自检表与数据复盘模板。' },
      { title: '短视频分镜策划包', desc: '镜头拆解表、画面提示词模板与素材交接清单。' }
    ],
    thirdPartyTitle: '精选第三方外链作品',
    thirdPartyItems: [
      { title: '创作者小店（占位）', desc: '后续仅收录已核验、授权清晰的实用工具与模板。', url: null as string | null }
    ],
    note: '声明：本站仅提供外链导航，不经手收款或结算（无二清）。付费与售后由对应第三方平台处理。',
    stores: ['小红书店铺', '闲鱼', '爱发电'].map(name => ({ name, url: null as string | null }))
  }
}

export const pricing = {
  intro: t(
    'Indicative links only. Check live rates, quotas, and regional terms on each official page.',
    '仅供参考。价格、免费额度与适用地区以各平台官方页面为准。'
  ),
  headers: [t('Provider', '服务商'), t('Best for', '擅长场景'), t('Free tier / pricing', '免费额度与计费'), t('Action', '入口')],
  visit: t('Official pricing', '查看官网'),
  referral: t('Partner link', '推广链接')
}

export const apiTrackLabels: Record<Lang, [string, string, string]> = {
  en: ['LLM & Coding', 'Image Models', 'Video Models'],
  zh: ['大语言模型', '图像模型', '视频模型']
}

const zhBadge = (zh: string): Localized<string | null> => ({ en: null, zh })
const domesticBadge = zhBadge('国内直连')
const alipayBadge = zhBadge('支持支付宝')
const webAlipayBadge = zhBadge('网页端支付宝')
const freeTierBadge: Localized<string | null> = t('Free tier', '免费额度')

const bailianZh: ApiProviderEntry = {
  id: 'aliyun-bailian',
  color: '#ff6a00',
  name: t('Alibaba Cloud Model Studio', '阿里云百炼'),
  use: t('Qwen models and multimodal apps', '通义千问长文本与多模态'),
  positioning: t('Full Qwen lineup with OpenAI-compatible API', '国内直连最稳的通义千问全家桶'),
  verdict: t(
    'Pick first when you need Qwen-Plus/Max, long Chinese context, or domestic enterprise SLAs.',
    '中文公文、长文档抽取、国内合规上线首选；OpenAI 协议直接平移，无需改代码架构。'
  ),
  pros: {
    en: ['Strong Chinese & long-context Qwen lineup', 'Drop-in OpenAI-compatible endpoint', 'High domestic uptime and SLA'],
    zh: ['国内直连稳定，延迟低', '通义千问全家桶齐全，兼容 OpenAI 协议', '新用户常有分模型免费试用包']
  },
  cons: {
    en: ['Console model IDs vary by region', 'Free trial expires quickly under heavy loops'],
    zh: ['控制台参数较繁杂，新手需分清地域', '部分旗舰模型峰值价格偏高']
  },
  bestValue: t(
    'Start with Qwen-Plus free trial quota, then lock pay-as-you-go caps for production.',
    '先领新用户分模型免费额度跑通原型；正式使用优先选 qwen-plus 按量计费，性价比高于直接上 Max。'
  ),
  pricing: t('Token-based billing; check console for starter quota', '按 Token 计费，开通百炼常见新用户免费额度'),
  metrics: {
    freeQuota: t('Starter trial quota per model', '新用户分模型限时免费'),
    directAccess: t('Direct domestic endpoint', '国内直连 · 支付宝/对公'),
    protocol: t('OpenAI compatible', '兼容 OpenAI SDK')
  },
  baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
  modelId: 'qwen-plus',
  envKey: 'DASHSCOPE_API_KEY',
  official: t('https://www.alibabacloud.com/help/en/model-studio/model-pricing', 'https://help.aliyun.com/zh/model-studio/model-pricing'),
  referralUrl: { en: null, zh: null },
  badge: domesticBadge
}
const siliconFlowZh: ApiProviderEntry = {
  id: 'siliconflow',
  color: '#6b5cff',
  name: t('SiliconFlow', '硅基流动'),
  use: t('Open-weight model inference', '开源大模型高速推理托管'),
  positioning: t('Fast domestic hub for DeepSeek, Qwen, and FLUX', '聚合 DeepSeek / Qwen / 开源生图的性价比底座'),
  verdict: t(
    'Best for switching between open-weight models with one key and testing small free models.',
    '想用一个 Key 同时调开源文本、重排与小模型原型验证时优先选它，轻量模型常驻免费。'
  ),
  pros: {
    en: ['One key covers DeepSeek, Qwen, and open image models', 'Several small models free to prototype', 'Standard OpenAI-compatible base URL'],
    zh: ['一个 Key 聚合 DeepSeek / Qwen 等开源模型', '多款 7B/8B 小模型与嵌入模型长期免费', '国内直连、支持微信/支付宝']
  },
  cons: {
    en: ['Free small models have tighter rate limits', 'Closed frontier models are not hosted here'],
    zh: ['免费小模型并发限频明显', '不提供闭源旗舰模型']
  },
  bestValue: t(
    'Use free 7B/8B models for dev tests and reserve paid balance for larger reasoning models.',
    '调试与批处理摘要先走免费小模型，正式复杂推理再按量切付费档，最省钱。'
  ),
  pricing: t('Per-token billing; select small models free', '按量计费；多款 7B/8B 小模型与嵌入模型支持免费调用'),
  metrics: {
    freeQuota: t('Select small models free', '部分轻量模型长期免费'),
    directAccess: t('Direct domestic endpoint', '国内直连 · 微信/支付宝'),
    protocol: t('OpenAI compatible', '兼容 OpenAI SDK')
  },
  baseUrl: 'https://api.siliconflow.cn/v1',
  modelId: 'Qwen/Qwen2.5-7B-Instruct',
  envKey: 'SILICONFLOW_API_KEY',
  official: t('https://www.siliconflow.com/pricing', 'https://www.siliconflow.cn/pricing'),
  referralUrl: { en: null, zh: null },
  badge: domesticBadge
}
const deepSeekZh: ApiProviderEntry = {
  id: 'deepseek',
  color: '#3b82f6',
  name: t('DeepSeek', 'DeepSeek'),
  use: t('Coding and reasoning', '代码重构与深度推理'),
  positioning: t('Low-cost reasoning with prompt cache discounts', '强代码与推理能力，缓存命中极低价'),
  verdict: t(
    'Best default for coding agents and structured reasoning when keeping token cost tight.',
    '日常写代码、拆需求、做结构化审查的性价比标杆；重复上下文记得利用缓存命中省钱。'
  ),
  pros: {
    en: ['Top coding & reasoning per dollar', 'Generous prompt caching discount', 'Simple OpenAI-compatible setup'],
    zh: ['代码与推理性价比极高', '上下文缓存命中大幅省费', '国内直连、按量充值无月租']
  },
  cons: {
    en: ['Peak-hour latency can spike occasionally', 'Text-focused; separate provider needed for media'],
    zh: ['高峰期偶尔波动排队', '专注文本/代码，生图视频需搭配其他平台']
  },
  bestValue: t(
    'Keep a stable system prompt prefix to trigger cache hits and run off-peak for batch jobs.',
    '固定系统提示词前缀吃满缓存折扣；批量离线任务尽量避开高峰时段按量跑最划算。'
  ),
  pricing: t('Token pricing with cached input rates', '按输入/输出 Token 计费，缓存命中与错峰大幅降价'),
  metrics: {
    freeQuota: t('Low pay-as-you-go floor', '按量充值无月租门槛'),
    directAccess: t('Direct domestic endpoint', '国内直连 · 支付宝/微信'),
    protocol: t('OpenAI compatible', '兼容 OpenAI SDK')
  },
  baseUrl: 'https://api.deepseek.com/v1',
  modelId: 'deepseek-chat',
  envKey: 'DEEPSEEK_API_KEY',
  official: t('https://api-docs.deepseek.com/quick_start/pricing', 'https://api-docs.deepseek.com/zh-cn/quick_start/pricing'),
  referralUrl: { en: null, zh: null },
  badge: domesticBadge
}
const volcanoArkZh: ApiProviderEntry = {
  id: 'volcano-ark',
  color: '#2563eb',
  name: t('Volcano Ark', '火山方舟'),
  use: t('Doubao text, vision, and video models', '豆包文本、视觉与视频多模态'),
  positioning: t('ByteDance foundation models with unified billing', '豆包全家桶统一入口，多模态吞吐高'),
  verdict: t(
    'Best for high-concurrency Chinese apps combining Doubao text, vision, and video pipelines.',
    '要做批量中文摘要、图文理解或接入字节系视觉/视频模型时优先选它，并发配额充足。'
  ),
  pros: {
    en: ['High throughput for text and multimodal tasks', 'Unified billing for text, vision, and video'],
    zh: ['豆包文本/视觉/视频统一账单，并发充足', '新开通赠送基础推理包', '国内直连速度稳']
  },
  cons: {
    en: ['Endpoint ID setup adds an extra onboarding step', 'Real-name verification required'],
    zh: ['需创建推理接入点，初次配置略繁琐', '需要个人或企业实名']
  },
  bestValue: t(
    'Claim the starter inference pack first, then route bulk tasks to Doubao-lite/pro.',
    '先用完新开通赠送的推理额度，再按任务复杂度分流到 lite / pro 档位最省。'
  ),
  pricing: t('Pay-as-you-go by token or task', '按 Token 或生成任务量计费，支持个人/企业实名'),
  metrics: {
    freeQuota: t('Starter inference package', '新开通赠送基础推理包'),
    directAccess: t('Direct domestic endpoint', '国内直连 · 实名即用'),
    protocol: t('OpenAI compatible', '兼容 OpenAI SDK')
  },
  baseUrl: 'https://ark.cn-beijing.volces.com/api/v3',
  modelId: 'doubao-1-5-pro-32k',
  envKey: 'ARK_API_KEY',
  official: t('https://www.volcengine.com/product/ark', 'https://www.volcengine.com/product/ark'),
  referralUrl: { en: null, zh: null },
  badge: domesticBadge
}
const klingZh: ApiProviderEntry = {
  id: 'kling',
  color: '#10b981',
  name: t('Kling', '可灵'),
  use: t('Video and image generation', '影视级图生视频与运镜'),
  positioning: t('Physics-stable human motion and camera control', '动作自然度与运镜控制突出的国内视频平台'),
  verdict: t(
    'Pick first for character shots, product turntables, and consistent image-to-video clips.',
    '做人物连贯动作、产品旋转展示和短剧分镜时优先选它；先确认首帧再跑图生视频更省积分。'
  ),
  pros: {
    en: ['Natural human motion and stable physics', 'Strong camera control and image-to-video'],
    zh: ['人物动作与物理连贯性在国内领先', '首帧图生视频可控性高，支持支付宝/微信']
  },
  cons: {
    en: ['Queue times grow during busy hours', 'High-res renders consume credits quickly'],
    zh: ['高画质/长镜头积分消耗快', '高峰期网页端排队较久']
  },
  bestValue: t(
    'Lock the still frame first, draft in standard mode, and upscale only final selects.',
    '先用低成本生图定稿首帧，再在标准模式抽镜头，确认满意的镜头才上高画质最省积分。'
  ),
  pricing: t('Credit plans and open API packages', '网页端积分制 + 开放平台 API 资源包'),
  metrics: {
    freeQuota: t('Daily check-in credits', '官方网页端日常体验积分'),
    directAccess: t('Direct domestic endpoint', '国内直连 · 支付宝/微信'),
    protocol: t('REST API (Async task)', 'REST 异步任务接口')
  },
  baseUrl: 'https://api.klingai.com/v1',
  modelId: 'kling-v2-master',
  envKey: 'KLING_API_KEY',
  official: t('https://klingai.kuaishou.com/', 'https://klingai.kuaishou.com/'),
  referralUrl: { en: null, zh: null },
  badge: domesticBadge
}
const jimengZh: ApiProviderEntry = {
  id: 'jimeng',
  color: '#14b8a6',
  name: t('Jimeng', '即梦'),
  use: t('Image and short video creation', '中文排版生图与短视频创意'),
  positioning: t('Strong Chinese typography rendering and style control', '中文海报文字渲染准确、出图审美在线'),
  verdict: t(
    'Best for covers, social visuals, and fast Chinese text-in-image drafts before motionizing.',
    '做公众号/小红书封面、带中文字体的海报静帧与创意短视频草稿时优先选它。'
  ),
  pros: {
    en: ['Accurate Chinese text rendering in images', 'Daily free starter credits'],
    zh: ['中文海报文字渲染准确率高', '审美在线，每日送基础免费积分']
  },
  cons: {
    en: ['Complex multi-character shots still need retries', 'Public API goes through Volcano Ark'],
    zh: ['复杂多人物互动镜头仍需抽卡', '程序化 API 调用需走火山方舟']
  },
  bestValue: t(
    'Use daily free web credits for cover drafts; upgrade monthly only during active campaigns.',
    '日常封面直接白嫖每日积分；集中出图期再按月开基础会员，停更期及时关自动续费。'
  ),
  pricing: t('Daily credits and tiered memberships', '网页端每日基础积分 + 分档会员'),
  metrics: {
    freeQuota: t('Daily free credits', '每日赠送基础积分'),
    directAccess: t('Direct domestic endpoint', '国内直连 · 抖音账号登录'),
    protocol: t('Web studio / Ark API', '网页端创作 / 方舟接口')
  },
  baseUrl: 'https://ark.cn-beijing.volces.com/api/v3',
  modelId: 'doubao-seedream-3-0-t2i',
  envKey: 'ARK_API_KEY',
  official: t('https://jimeng.jianying.com/', 'https://jimeng.jianying.com/'),
  referralUrl: { en: null, zh: null },
  badge: domesticBadge
}
const openCodeGoZh: ApiProviderEntry = {
  id: 'opencode-go',
  color: '#22c55e',
  name: t('OpenCode Go', 'OpenCode Go'),
  use: t('Coding agent model access', '终端编程智能体直连订阅'),
  positioning: t('Ready-to-use coding subscription for OpenCode CLI', '免复杂绑卡，适配 OpenCode 终端编程'),
  verdict: t(
    'Pick when you want a fixed monthly coding allowance inside OpenCode without juggling keys.',
    '适合经常用终端 AI 写代码、不想自己维护多平台余额与外币卡的用户，按月封顶更省心。'
  ),
  pros: {
    en: ['Flat predictable monthly coding budget', 'Native integration with OpenCode CLI'],
    zh: ['支持支付宝官方直付，省去绑外币卡麻烦', '按月封顶预算可控，原生适配 OpenCode']
  },
  cons: {
    en: ['Tied mainly to OpenCode workflow', 'Heavy loops can hit rolling plan caps'],
    zh: ['主要围绕 OpenCode 终端场景', '高频连续跑任务会触发周期额度上限']
  },
  bestValue: t(
    'Start on the entry monthly tier and switch heavier batch diffs to DeepSeek API if needed.',
    '先开基础月付档，把大段批处理或长文本拆给按量 API，组合起来性价比最高。'
  ),
  pricing: t('Subscription tiers available on the official site', '官方订阅套餐，结账支持支付宝'),
  metrics: {
    freeQuota: t('Fixed monthly plans', '低门槛订阅档位'),
    directAccess: t('Official checkout', '支持支付宝官方直付'),
    protocol: t('OpenCode native', 'OpenCode 原生适配')
  },
  baseUrl: 'https://opencode.ai/zen/v1',
  modelId: 'opencode-go',
  envKey: 'OPENCODE_API_KEY',
  official: t('https://opencode.ai/go', 'https://opencode.ai/go'),
  referralUrl: { en: null, zh: null },
  badge: alipayBadge,
  pitfall: t('Verify plan quotas and renewal terms directly in your own account.', '建议直接在本人官方账号下单，核对额度重置周期与续费说明。')
}
const grokEntry: ApiProviderEntry = {
  id: 'grok-xai',
  color: '#71717a',
  name: t('Grok / xAI', 'Grok / xAI'),
  use: t('Reasoning, chat, and image workflows', '强推理、实时搜索与图像生成'),
  positioning: t('Direct reasoning with fast web image iteration', '推理直爽、网页端集成生图与对话'),
  verdict: t(
    'Strong backup model for tough debugging, second-opinion reviews, and quick image drafts.',
    '作为代码排错与第二意见的强力备选；网页端订阅可直接用支付宝，比找第三方代充安全得多。'
  ),
  pros: {
    en: ['Fast candid reasoning and live info', 'OpenAI-compatible REST API'],
    zh: ['网页端官方支持支付宝付款', '推理直爽，适合做代码审查第二意见', 'API 兼容 OpenAI 协议']
  },
  cons: {
    en: ['API billing is separate from web subscription', 'Less tailored to long Chinese formatting'],
    zh: ['网页订阅额度与 API 余额相互独立', '中文长文排版细腻度不如国产模型']
  },
  bestValue: t(
    'Use the web plan for interactive chat & image drafts; top up API only for automated scripts.',
    '日常对话与生图走网页端官方订阅（支付宝）；只有脚本自动化调用时才单独充少量 API。'
  ),
  pricing: t('Official API and web subscription plans', '官方 API 与网页端方案；网页端支持支付宝'),
  metrics: {
    freeQuota: t('Limited web access', '网页端含基础免费体验'),
    directAccess: t('Official web & API', '网页端支持支付宝'),
    protocol: t('OpenAI compatible', '兼容 OpenAI SDK')
  },
  baseUrl: 'https://api.x.ai/v1',
  modelId: 'grok-3-mini',
  envKey: 'XAI_API_KEY',
  official: t('https://x.ai/', 'https://x.ai/'),
  referralUrl: { en: null, zh: null },
  badge: webAlipayBadge,
  pitfall: t('Always manage billing and API keys inside your own official account.', '提醒：Grok 需在官方网页端下单（支持支付宝），请勿轻信第三方代充或共享账号。')
}
const openRouterEntry: ApiProviderEntry = {
  id: 'openrouter',
  color: '#6366f1',
  name: t('OpenRouter', 'OpenRouter'),
  use: t('Unified multi-model routing', '一匙通多模型统一网关'),
  positioning: t('One OpenAI-compatible key for 100+ models', '一个 Key 切换百余款闭源与开源模型'),
  verdict: t(
    'Best router for benchmarking models side-by-side and falling back to rate-limited :free models.',
    '做多模型横评和兜底路由最方便，带 :free 后缀的模型可在限频内零成本测试。'
  ),
  pros: {
    en: ['100+ models behind one API key', 'Dedicated :free model pool for testing', 'Transparent per-model pass-through pricing'],
    zh: ['一个 Key 畅切百余款国内外模型', ':free 池支持零成本限频测试', '按官方价格透明透传']
  },
  cons: {
    en: ['Free models are heavily rate-limited', 'Extra routing hop adds slight latency'],
    zh: ['免费模型限频且偶尔排队', '经海外网关多一跳延迟']
  },
  bestValue: t(
    'Prototype with :free models first; add a small prepaid balance to unlock fallback routing.',
    '测试期先白嫖 :free 模型池；正式多模型对比只充最小额度，避免资金沉淀。'
  ),
  pricing: t('Rate-limited free models plus pass-through billing', ':free 模型限频免费，其余按官方原价透传'),
  metrics: {
    freeQuota: t(':free model pool (rate-limited)', ':free 池限频免费'),
    directAccess: t('Global endpoint', '海外官网 · 需注意网络'),
    protocol: t('OpenAI compatible', '兼容 OpenAI SDK')
  },
  baseUrl: 'https://openrouter.ai/api/v1',
  modelId: 'meta-llama/llama-3.3-70b-instruct:free',
  envKey: 'OPENROUTER_API_KEY',
  official: t('https://openrouter.ai/pricing', 'https://openrouter.ai/pricing'),
  referralUrl: { en: null, zh: null },
  badge: freeTierBadge
}
const googleAiEntry: ApiProviderEntry = {
  id: 'google-ai-studio',
  color: '#4285f4',
  name: t('Google AI Studio (Gemini)', 'Google AI Studio (Gemini)'),
  use: t('Multimodal reasoning and prototypes', '超长上下文与多模态原型'),
  positioning: t('Huge context window with generous Flash free tier', '长文档/视频理解王者，Flash 免费额度宽裕'),
  verdict: t(
    'Pick first for parsing long PDFs, repos, audio/video files, and zero-cost MVP prototypes.',
    '分析长 PDF、代码库、音频或视频截图首选；原型阶段优先用 Flash 免费层控制成本。'
  ),
  pros: {
    en: ['Massive context window for repos & video', 'Generous free tier on Flash models', 'OpenAI-compatible endpoint available'],
    zh: ['超大上下文，整库/长视频理解极强', 'Flash 免费层额度宽裕', '支持 OpenAI 兼容接口']
  },
  cons: {
    en: ['Free tier enforces per-minute rate caps', 'Data terms differ between free and paid tiers'],
    zh: ['免费层有每分钟请求限额', '免费层与付费层数据隐私条款不同']
  },
  bestValue: t(
    'Stay on Flash free tier for non-sensitive prototypes; enable billing only for private data.',
    '非敏感原型直接用 Flash 免费层零成本跑；涉及隐私或商业数据时切换付费档。'
  ),
  pricing: t('Generous rate-limited free tier on Flash models', 'Flash 系列提供限量免费 API 调用'),
  metrics: {
    freeQuota: t('Free tier (rate-limited)', 'Flash 免费层'),
    directAccess: t('Global endpoint', 'Google 官方控制台'),
    protocol: t('OpenAI compatible', '兼容 OpenAI SDK')
  },
  baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai/',
  modelId: 'gemini-2.5-flash',
  envKey: 'GEMINI_API_KEY',
  official: t('https://ai.google.dev/gemini-api/docs/pricing'),
  referralUrl: { en: null, zh: null },
  badge: freeTierBadge
}
const cloudflareEntry: ApiProviderEntry = {
  id: 'cloudflare-workers-ai',
  color: '#f38020',
  name: t('Cloudflare Workers AI', 'Cloudflare Workers AI'),
  use: t('Edge inference without server setup', '零运维边缘推理节点'),
  positioning: t('Serverless AI bundled right next to Pages/Workers', '与静态站同生态，每日免费 Neurons 额度'),
  verdict: t(
    'Best for lightweight classification, summaries, or edge APIs attached to Cloudflare Pages.',
    '静态站想补一个极轻量分类或摘要端点时，免单独开服务器即可跑在边缘网络。'
  ),
  pros: {
    en: ['Daily free Neurons refreshed automatically', 'Zero server ops beside Cloudflare Pages'],
    zh: ['每日免费额度自动刷新', '与 Cloudflare Pages 同生态，零运维']
  },
  cons: {
    en: ['Smaller open-weight catalog than OpenRouter', 'Not suited for heavy frontier coding'],
    zh: ['模型数量少于专门聚合网关', '不适合复杂大型代码生成']
  },
  bestValue: t(
    'Bundle tiny summarization or moderation calls inside the free daily Neuron cap.',
    '最适合把轻量的标签分类、摘要提取放到每日免费额度里，几乎零成本。'
  ),
  pricing: t('10,000 free Neurons daily, then usage billing', '每日基础免费额度，超出按量计费'),
  metrics: {
    freeQuota: t('Daily free allocation', '每日免费额度刷新'),
    directAccess: t('Global edge network', '全球边缘节点'),
    protocol: t('OpenAI compatible', '兼容 OpenAI SDK')
  },
  baseUrl: 'https://api.cloudflare.com/client/v4/accounts/ACCOUNT_ID/ai/v1',
  modelId: '@cf/meta/llama-3.1-8b-instruct',
  envKey: 'CF_API_TOKEN',
  official: t('https://developers.cloudflare.com/workers-ai/platform/pricing/'),
  referralUrl: { en: null, zh: null },
  badge: freeTierBadge
}
const openAiEntry: ApiProviderEntry = {
  id: 'openai',
  color: '#10a37f',
  name: t('OpenAI'),
  use: t('General coding, reasoning, and image generation', '通用编程、推理与图像生成'),
  positioning: t('Reference standard for structured outputs & tool calls', '工具调用、结构化输出与多模态基准线'),
  verdict: t(
    'Pick when you need battle-tested JSON schema adherence, Codex workflows, or GPT image edits.',
    '需要最稳的 JSON Schema 输出、复杂工具调用或图像编辑管线时的参考基准。'
  ),
  pros: {
    en: ['Most reliable structured outputs & tool calling', 'Broad ecosystem and SDK support'],
    zh: ['结构化输出与工具调用最稳', '第三方生态与 SDK 兼容性最高']
  },
  cons: {
    en: ['Higher cost on flagship models', 'No free API tier for ongoing testing'],
    zh: ['旗舰模型单价较高', 'API 无长期免费层']
  },
  bestValue: t(
    'Default to gpt-4.1-mini for routing and batch work; escalate to full models only for hard steps.',
    '常规路由与解析走 mini 档位，只把最关键的推理步骤交给旗舰模型，成本直降。'
  ),
  pricing: t('Usage-based billing by model tier', '按模型档位与 Token/张数计费'),
  metrics: {
    freeQuota: t('Prepaid credits', '预付额度按量扣费'),
    directAccess: t('Global endpoint', '官方控制台直连'),
    protocol: t('Native OpenAI SDK', '原生 OpenAI 协议')
  },
  baseUrl: 'https://api.openai.com/v1',
  modelId: 'gpt-4.1-mini',
  envKey: 'OPENAI_API_KEY',
  official: t('https://platform.openai.com/'),
  referralUrl: { en: null, zh: null }
}
const anthropicEntry: ApiProviderEntry = {
  id: 'anthropic',
  color: '#d97757',
  name: t('Anthropic'),
  use: t('Long-context coding and analysis', '长上下文代码工程与审校'),
  positioning: t('Reliable refactoring, diffs, and nuanced technical writing', '大型代码库重构与精密文本审校主力'),
  verdict: t(
    'Pick first for complex multi-file diffs, code reviews, and strict editorial constraints.',
    '跨文件重构、PR 深度审查与严格遵循长篇约束文档时的主力选择。'
  ),
  pros: {
    en: ['Best instruction following on long specs', 'Clean multi-file code refactoring'],
    zh: ['长约束文档遵循度与代码重构极稳', '文风自然，技术审校准确度高']
  },
  cons: {
    en: ['Uses proprietary Messages API format', 'Token costs add up without prompt caching'],
    zh: ['非 OpenAI 原生协议，需对应 SDK', '不开缓存时输出单价较高']
  },
  bestValue: t(
    'Turn on prompt caching for repo context and use Sonnet for 90% of engineering tasks.',
    '工程主力优先选 Sonnet 并开启上下文缓存，只在极难架构问题时升级高阶档位。'
  ),
  pricing: t('Token billing with prompt cache savings', '按 Token 计费，缓存命中可显著省费'),
  metrics: {
    freeQuota: t('Prepaid credits', '按量付费（支持缓存）'),
    directAccess: t('Global endpoint', '官方控制台直连'),
    protocol: t('Messages REST API', 'Anthropic Messages API')
  },
  baseUrl: 'https://api.anthropic.com/v1',
  modelId: 'claude-sonnet-4-20250514',
  envKey: 'ANTHROPIC_API_KEY',
  official: t('https://docs.anthropic.com/en/docs/about-claude/pricing'),
  referralUrl: { en: null, zh: null }
}
const falEntry: ApiProviderEntry = {
  id: 'fal',
  color: '#a855f7',
  name: t('fal.ai'),
  use: t('Fast image and video model APIs', '超快开源生图与视频 API'),
  positioning: t('Low-latency hosting for FLUX and video checkpoints', '按秒/按张计费的高速媒体模型网关'),
  verdict: t(
    'Best for production image pipelines and quick A/B testing across FLUX and video models.',
    '批量生成游戏/海报素材或快速横评 FLUX 与各类视频模型时的主力 API 平台。'
  ),
  pros: {
    en: ['Fast serverless hosting for FLUX & video checkpoints', 'Pay strictly per image or GPU second'],
    zh: ['开源生图/视频模型更新极快', '按张或按秒计费无月租']
  },
  cons: {
    en: ['Async queue API differs from OpenAI image SDK', 'Prices vary widely across checkpoints'],
    zh: ['异步队列接口需额外封装', '不同模型单价差异较大']
  },
  bestValue: t(
    'Run fast drafts on FLUX schnell/dev and switch to pro checkpoints only for final art.',
    '草图阶段先跑 dev/schnell 快速试构图，定稿后再上旗舰权重出高清图。'
  ),
  pricing: t('Pay per output or compute second', '按生成数量或 GPU 秒数计费'),
  metrics: {
    freeQuota: t('Pay-per-use floor', '无月租按需计费'),
    directAccess: t('Global endpoint', '海外官网直连'),
    protocol: t('Queue REST API', '异步队列 REST API')
  },
  baseUrl: 'https://queue.fal.run',
  modelId: 'fal-ai/flux/dev',
  envKey: 'FAL_KEY',
  official: t('https://fal.ai/'),
  referralUrl: { en: null, zh: null }
}
const stabilityEntry: ApiProviderEntry = {
  id: 'stability',
  color: '#8b5cf6',
  name: t('Stability AI'),
  use: t('Controlled image generation', '可控构图与风格图像生成'),
  positioning: t('Predictable SD3.5 generation, inpaint, and upscaling', '专注 SD3.5 生成、局部重绘与高清放大'),
  verdict: t(
    'Pick when you need deterministic upscaling, background removal, or inpaint endpoints.',
    '做资产去底、高清放大和可控局部重绘流水线时的稳定备选。'
  ),
  pros: {
    en: ['Dedicated endpoints for upscale, remove-bg, and inpaint', 'Clear credit math per call'],
    zh: ['去底/放大/局部重绘接口成熟', '单次扣点规则透明']
  },
  cons: {
    en: ['Typography lags behind newer models', 'Credit packs can expire'],
    zh: ['文字渲染不如新一代模型', '注意积分包有效期']
  },
  bestValue: t(
    'Use Stability for post-processing utilities (upscale/cutout) rather than complex text posters.',
    '最划算用法是只拿它做去底、高清放大和局部修图，生图主力配其他模型。'
  ),
  pricing: t('Credit-based API pricing', '按积分计费，操作透明'),
  metrics: {
    freeQuota: t('Starter trial credits', '注册含初始测试积分'),
    directAccess: t('Global endpoint', '海外官网直连'),
    protocol: t('Multipart REST API', 'REST 接口')
  },
  baseUrl: 'https://api.stability.ai/v2beta',
  modelId: 'sd3.5-large-turbo',
  envKey: 'STABILITY_API_KEY',
  official: t('https://platform.stability.ai/'),
  referralUrl: { en: null, zh: null }
}
const runwayEntry: ApiProviderEntry = {
  id: 'runway',
  color: '#64748b',
  name: t('Runway', 'Runway'),
  use: t('Video generation and camera control', '镜头语言与影视级视频生成'),
  positioning: t('Precise camera pan/tilt control for storyboards', '运镜控制细腻，适合分镜动态预演'),
  verdict: t(
    'Pick for stylized cinematic camera moves when domestic engines struggle with framing.',
    '需要强镜头感与风格化影视运镜预演时作为补充选项。'
  ),
  pros: {
    en: ['Best-in-class camera pan/tilt/zoom control', 'Clean storyboard pre-vis quality'],
    zh: ['运镜控制与镜头语言细腻', '适合风格化分镜动态预演']
  },
  cons: {
    en: ['Higher credit cost per second', 'Overkill for simple talking-head clips'],
    zh: ['每秒成本相对偏高', '简单日常镜头用国产可灵/即梦更划算']
  },
  bestValue: t(
    'Use Turbo for motion timing tests before rendering hero shots at full quality.',
    '先用 Turbo 档位验证镜头节奏，只把核心高光镜头升到高画质档。'
  ),
  pricing: t('Credit plans and API billing', '按积分与官方 API 计费'),
  metrics: {
    freeQuota: t('Limited starter credits', '新号含少量体验积分'),
    directAccess: t('Global endpoint', '海外官网直连'),
    protocol: t('REST API (Async task)', 'REST 异步任务接口')
  },
  baseUrl: 'https://api.dev.runwayml.com/v1',
  modelId: 'gen4_turbo',
  envKey: 'RUNWAYML_API_SECRET',
  official: t('https://runwayml.com/', 'https://runwayml.com/'),
  referralUrl: { en: null, zh: null },
  badge: zhBadge('官方入口')
}
const lumaEntry: ApiProviderEntry = {
  id: 'luma',
  color: '#06b6d4',
  name: t('Luma'),
  use: t('Keyframe and motion video generation', '首尾帧插值与动态视频'),
  positioning: t('Clean start/end keyframe transitions', '首尾关键帧过渡丝滑，适合循环背景'),
  verdict: t(
    'Best for bridging two approved stills into a smooth looping or transition clip.',
    '已有两张定稿静帧、想生成自然衔接过渡镜头时优先选它。'
  ),
  pros: {
    en: ['Smooth start-to-end keyframe interpolation', 'Clean loopable motion backgrounds'],
    zh: ['首尾关键帧过渡丝滑', '适合做循环背景与转场镜头']
  },
  cons: {
    en: ['Less fine-grained camera path UI than Runway', 'Fast action can soften fine details'],
    zh: ['复杂运镜控制不如 Runway', '高速动作偶尔细节发糊']
  },
  bestValue: t(
    'Feed two clean keyframes rather than prompting from scratch to cut wasted retries.',
    '先准备好首尾两张定稿图再做插值，比纯文生视频成功率高得多，省一半抽卡费。'
  ),
  pricing: t('Usage credits and API plans', '按生成积分与 API 套餐计费'),
  metrics: {
    freeQuota: t('Monthly free web gens', '网页端含基础体验额度'),
    directAccess: t('Global endpoint', '海外官网直连'),
    protocol: t('REST API (Async task)', 'REST 异步任务接口')
  },
  baseUrl: 'https://api.lumalabs.ai/dream-machine/v1',
  modelId: 'ray-2',
  envKey: 'LUMAAI_API_KEY',
  official: t('https://lumalabs.ai/'),
  referralUrl: { en: null, zh: null }
}

export const apiTracks: Record<Lang, Record<ApiTrackId, ApiProviderEntry[]>> = {
  en: {
    text: [openAiEntry, googleAiEntry, anthropicEntry, { ...grokEntry, badge: undefined }, openRouterEntry, cloudflareEntry],
    image: [openAiEntry, googleAiEntry, falEntry, stabilityEntry],
    video: [runwayEntry, falEntry, { ...googleAiEntry, name: t('Google AI Studio (Veo)'), use: t('Audio-visual video prototypes') }, lumaEntry]
  },
  zh: {
    text: [bailianZh, siliconFlowZh, deepSeekZh, volcanoArkZh, openCodeGoZh, grokEntry, openRouterEntry],
    image: [jimengZh, klingZh, volcanoArkZh, bailianZh, grokEntry],
    video: [klingZh, jimengZh, volcanoArkZh, runwayEntry]
  }
}

export const providers: Provider[] = [
  googleAiEntry,
  bailianZh,
  siliconFlowZh,
  deepSeekZh,
  openRouterEntry,
  cloudflareEntry
].map(({ name, use, pricing: rate, official, referralUrl }) => ({ name, use, pricing: rate, official, referralUrl }))

export const digest = {
  updated: t('Updated', '更新于'),
  sample: t('Sample snapshot', '示例数据'),
  loading: t('Loading repositories…', '正在加载仓库…'),
  error: t('The digest is unavailable. Check your connection and try again.', '暂时无法加载速报，请检查网络后重试。'),
  retry: t('Try again', '重试'),
  stars: t('stars', '星标')
}

export const setupCommands: SetupCommand[] = [
  {
    tool: 'WorkBuddy',
    command: 'unzip -n everyday-suite.zip -d ./skills/everyday-suite',
    note: t('Extract into your local skills folder and attach SKILL.md.', '解压到本地技能目录，在任务中引用 SKILL.md。')
  },
  {
    tool: 'Claude Code',
    command: 'mkdir -p .claude/skills && unzip -n everyday-suite.zip -d .claude/skills/',
    note: t('Drops the pack into project-scoped Claude Code skills.', '直接放入项目级 .claude/skills/ 目录即可读取。')
  },
  {
    tool: 'Codex',
    command: 'mkdir -p .codex/skills && unzip -n everyday-suite.zip -d .codex/skills/',
    note: t('Keep the extracted README_QUICKSTART.md beside your repo rules.', '解压后将 README_QUICKSTART.md 与仓库规则放在一起。')
  },
  {
    tool: 'OpenCode',
    command: 'mkdir -p .opencode/skills && unzip -n everyday-suite.zip -d .opencode/skills/',
    note: t('Loads cleanly as markdown instruction files.', '以纯文本 Markdown 方式加载，便于版本管理。')
  }
]

export const creatorPlatforms: PlatformCard[] = [
  {
    id: 'douyin-mini',
    name: '抖音小站',
    tagline: '轻量化互动工具 / 实用小站挂载',
    fit: '适合把单页小工具、测试卡或模板合集做成可直接打开的移动端页面。',
    threshold: '门槛：需完成官方实名与类目核验，具体准入条件以抖音开放平台最新公告为准。',
    checklist: [
      '准备原创功能说明与真实操作截图，不夸大效果或承诺收益。',
      '核对当前官方入驻资格与类目要求，以平台最新规则页为准。',
      '确保页面无站外导流违规元素、无第三方代收款入口。'
    ],
    bioTemplate: '【工具名称】一句话说明核心用途（例如：帮助创作者快速整理选题与排版清单）。纯前端本地运行，不收集隐私数据，打开即可使用。',
    entryLabel: '抖音开放平台入口',
    url: null
  },
  {
    id: 'douyin-card',
    name: '抖音兴趣卡',
    tagline: '内容挂载 · 工具与专题卡片',
    fit: '适合图文与短视频创作者把可复用清单、模板索引挂在作品下方。',
    threshold: '门槛：按当期官方挂载权限与内容垂直度审核，不提供代开或代提交。',
    checklist: [
      '卡片标题与封面和正文强相关，避免标题党或货不对板。',
      '先准备 3–5 个稳定可用的原创示例页面或清单再提交审核。',
      '定期清理失效链接，保留清晰的使用说明与版权标识。'
    ],
    bioTemplate: '【专题卡片】内含 X 套原创清单与实操模板，适合新手照着步骤完成一次完整流程。点击查看使用说明与示例。',
    entryLabel: '兴趣卡活动入口',
    url: null
  },
  {
    id: 'kuaishou-yoola',
    name: '快手 Yoola',
    tagline: '创作者工具与互动内容生态',
    fit: '适合轻量互动工具、AI 提示词模板和实用型内容作品试水。',
    threshold: '门槛：以快手 Yoola 官方后台当前开放类目与实名规则为准。',
    checklist: [
      '明确目标用户与单一核心玩法，首屏直接展示怎么用。',
      '遵守平台对 AI 生成内容与素材来源的标注要求。',
      '入驻门槛与结算规则以快手官方后台公告为准，切勿轻信代过审。'
    ],
    bioTemplate: '【互动工具】解决「具体场景」的轻量小工具：输入你的内容方向 → 生成结构化建议与检查清单。原创制作，如含 AI 辅助已按规则标注。',
    entryLabel: '快手 Yoola 官方入口',
    url: null
  },
  {
    id: 'kuaishou-spark',
    name: '快手星火计划',
    tagline: '内容创作与任务激励',
    fit: '适合持续输出实用教程、工具实测或模板拆解视频的账号参与。',
    threshold: '门槛：按当期官方任务说明的账号等级、选题标签与发布时长要求参与。',
    checklist: [
      '按当期官方任务说明对齐选题方向、标签与时长要求。',
      '保留原始录屏与提示词文档，便于证明原创制作过程。',
      '结算周期和达标条件以活动页面实时公示为准。'
    ],
    bioTemplate: '【实测拆解】本期演示「工具/工作流名称」从 0 到成品的完整步骤，附真实录屏与可复用检查表，按官方向导参与任务。',
    entryLabel: '星火计划官方入口',
    url: null
  },
  {
    id: 'bilibili-toy',
    name: 'B站 Toy',
    tagline: '轻互动页面与小工具投稿',
    fit: '适合发布给 UP 主和观众直接上手体验的纯前端交互工具或小游戏。',
    threshold: '门槛：需通过 B站开放平台/投稿规范审核，纯静态包体更易通过。',
    checklist: [
      '优先保证手机端与桌面端都能秒开，不依赖复杂后端配置。',
      '打包前清理测试代码、外部追踪脚本和未授权字体/图片。',
      '附上简明玩法说明与开源致谢，审核规则以 B站开放平台最新说明为准。'
    ],
    bioTemplate: '【B站 Toy 简介】一个开箱即用的轻量小工具/互动页，电脑与手机浏览器均可直接体验。无广告无登录，开源组件均已保留许可声明。',
    entryLabel: 'B站 Toy 官方入口',
    url: null
  }
]

export const playbooks = [
  {
    category: t('Writing', '写作'),
    title: t('Turn transcripts into a checked draft', '把采访录音整理成可核对的初稿'),
    steps: [
      t('Share a transcript with speaker labels. Ask for three angles and one direct quote per angle.', '标出说话人，给出采访转写稿。请智能体列三个选题角度，每个角度附一句原话。'),
      t('Pick one angle, draft from a concrete scene, and verify every quote and date against the source.', '选定一个角度，从具体场景起笔。定稿前逐一核对引语和日期。')
    ]
  },
  {
    category: t('Visual/Video', '视觉与视频'),
    title: t('Keep a character consistent across shots', '让不同镜头中的角色保持一致'),
    steps: [
      t('Lock character traits, light direction, and palette in one reference block. Approve a single still first.', '固定角色描述、光线方向和色板，先确认一张参考静帧。'),
      t('Reuse that block on every shot. Change only framing and action, then check eyelines before cutting.', '每个镜头复用同一段设定，只改景别和动作。剪辑前检查视线方向是否衔接。')
    ]
  },
  {
    category: t('Coding', '编程'),
    title: t('Reproduce a bug before editing', '先复现，再让智能体修复'),
    steps: [
      t('Write the input, expected output, and actual failure. Request a minimal failing test first.', '写清输入、期望结果与实际报错。让智能体先写一个能复现问题的最小测试。'),
      t('Run the test, ask for the smallest patch, rerun the suite, and inspect the diff before merging.', '运行测试并要求最小改动，随后重跑该用例和相关测试，合并前检查差异。')
    ]
  },
  {
    category: t('Zero-Cost Setup', '零成本搭建'),
    title: t('Use official free tiers and avoid resellers', '优先用官方免费额度，避开代充与共享账号'),
    steps: [
      t('Open your own provider account. Check rate limits, data policy, and reset windows with a non-sensitive sample.', '使用本人注册的官方账号，确认模型限额、数据条款和重置时间。先用不敏感样本测试。'),
      t('Use a dedicated API key so you can monitor spend and revoke access anytime. Skip shared accounts.', '避免来源不明的代充卡与共享账号，防止断供或泄露对话与密钥。使用官方 API 和独立密钥方便查账与吊销。'),
      t('Never ship keys in browser code. Set a spending cap and pause at the free limit until you approve a budget.', '不要把密钥写进网页。能设限额就先设置，用完免费额度先暂停，核算预算后再决定是否付费。')
    ]
  }
]

export const gachaAssets: import('../types').GachaAsset[] = [
  {
    id: 'prompt-cut-fluff',
    rarity: 'celadon',
    kind: t('Skill Prompt', '技能微指令'),
    title: t('Strip AI filler in 1 pass', '一键去除 AI 套话与废话'),
    summary: t('Rewrites bloated drafts into tight, concrete prose while keeping facts intact.', '保留全部事实与数据，删掉空洞修饰词与模板过渡句。'),
    copyText:
      'Rewrite the text below. Keep every fact, date, and number. Delete generic intros, filler adverbs, and corporate buzzwords. Use short active sentences and flag any unsupported claim.'
  },
  {
    id: 'prompt-diff-review',
    rarity: 'slate',
    kind: t('Dev Prompt', '高阶工程 Prompt'),
    title: t('Strict PR regression check', '最小改动 PR 回归审查'),
    summary: t('Maps each requirement to code and test lines, ranking real bugs by severity.', '逐条对照需求、改动行与测试覆盖，按严重度输出真实风险。'),
    copyText:
      'Review this diff against the issue spec. Map each requirement to file:line and a test. List concrete regressions by severity, separate untested assumptions, and propose the smallest check.'
  },
  {
    id: 'trick-local-zip',
    rarity: 'amber',
    kind: t('CLI Trick', '冷门实用技巧'),
    title: t('Drop SkillCube pack into Claude Code', '一行命令装好技能包（不覆盖已有文件）'),
    summary: t('Safe unzip -n keeps your customized SKILL.md edits intact on updates.', '使用 unzip -n 防止升级覆盖你本地调好的规则文件。'),
    copyText: 'mkdir -p .claude/skills && unzip -n everyday-suite.zip -d .claude/skills/'
  },
  {
    id: 'prompt-weekly-exec',
    rarity: 'slate',
    kind: t('Office Prompt', '高阶办公 Prompt'),
    title: t('3-part weekly brief builder', '30 秒生成不吹牛的周报摘要'),
    summary: t('Turns messy notes into Done / Blocked / Next with clear owners and dates.', '把零散聊天记录整理成「已完成 / 卡点 / 下周计划」。'),
    copyText:
      'Turn these raw notes into a concise weekly brief with 3 sections: Shipped (with outcome), Blocked (with owner & needed decision), and Next Week (max 3 measurable items).'
  },
  {
    id: 'prompt-visual-lock',
    rarity: 'celadon',
    kind: t('Visual Prompt', '视觉控场微指令'),
    title: t('Character & lighting lock block', '跨镜头角色与光影锁定块'),
    summary: t('Prevents drift between storyboard frames by pinning traits, light, and palette.', '固定角色特征、光源方向和色板，避免连续生图人物变脸。'),
    copyText:
      '[LOCK] Character: keep exact face, hair, and outfit. Lighting: soft top-left studio key light, subtle cool rim. Palette: slate #0F1520, cyan #38BDF8. Change only camera framing and pose.'
  },
  {
    id: 'gold-streak-audit',
    rarity: 'gold',
    kind: t('Streak Bonus', '连签隐藏黑金签'),
    title: t('Full-stack launch QA checklist prompt', '上线前终极体检提示词（连签解锁）'),
    summary: t('Audits links, mobile overflow, contrast, secrets, and empty states in one run.', '一次检查死链、手机横滚、对比度、密钥泄露与空态兜底。'),
    copyText:
      'Audit this repository before launch: 1) hardcoded secrets or broken links, 2) 390px horizontal overflow, 3) contrast issues on light/dark themes, 4) unhandled fetch errors, 5) placeholder copy. Return prioritized fixes with exact file paths.',
    minStreak: 3
  }
]

export const studio = {
  samplesTitle: t('Sample wall', '实操样板'),
  samples: [
    {
      name: t('everyday-suite (v1.0.0)', 'everyday-suite（v1.0.0）'),
      desc: t('Modular markdown skills, weekly report template, and QA gate shipped as a static ZIP.', '纯静态开源技能包，含多场景指令、周报模板与自检清单。'),
      href: '/downloads/everyday-suite.zip',
      download: true
    },
    {
      name: t('SkillCube', 'SkillCube / 格物'),
      desc: t('Static 3D CSS workbench with typed packs, API tracks, and automated GitHub digest snapshots.', '零后端静态双品牌工作台，含技能包下载、三轨接口滚筒与每日开源摘要。'),
      href: SITE_CONFIG.repo,
      download: false
    }
  ],
  en: {
    intro: 'SkillCube is an open-source AI tool product. Contribute packs, report issues, or propose evaluation templates via GitHub.',
    brief: 'Share a reproducible workflow, a sanitized input sample, and the output format you expect. Never send credentials or private data.',
    action: 'Email maintainer',
    repo: 'Open GitHub repository',
    placeholder: 'Repository URL pending publication',
    roadmapTitle: 'Cloud evaluation roadmap',
    roadmapDesc: 'Planned, not yet live: reproducible side-by-side skill evaluation runs on versioned fixtures so contributors can compare prompts before merging.'
  },
  zh: {
    intro: '带上一个具体任务和一份脱敏样例，先确认交付范围与报价，再开始制作。',
    tiers: [
      { title: 'Skill / 提示词工作流', price: '¥99–299', desc: '围绕单一清晰场景，交付技能文件、脱敏输入样例与使用说明。' },
      { title: '轻量 AI 网页工具 / 脚本', price: '¥500+', desc: '按复杂度透明报价，交付可运行工具、源码与基础部署文档。' }
    ],
    inScopeTitle: '接什么（范围内）',
    inScope: ['可复用的 Skill / 提示词工作流整理', '单页静态工具、模板站与轻量脚本', '开源仓库文档与本地打包流程'],
    outOfScopeTitle: '不接什么（范围外）',
    outOfScope: ['灰色产业链、代充或违反平台规则的自动化脚本', '无清晰验收标准的大型系统长期外包', '承诺流量收益或代过平台审核'],
    form: '飞书需求表',
    formUrl: null as string | null,
    qr: '联系二维码',
    qrSrc: null as string | null
  }
}
