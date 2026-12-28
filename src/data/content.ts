import { BookOpen, CodeXml, Layers3, Newspaper, Package, WandSparkles } from 'lucide-react'
import type { Face, Localized, Provider } from '../types'

const t = (en: string, zh = en): Localized => ({ en, zh })
const email = 'hello@skillcube.dev'
const kitName = 'wechat-baijiahao-writer'
const archive = kitName + '.zip'

export const SITE_CONFIG = {
  name: 'SkillCube',
  email,
  repo: 'https://github.com/skillcube/skillcube',
  repoBase: 'https://github.com/',
  repoReady: false,
  inquiry: 'mailto:' + email + '?subject=Project%20inquiry&body=Goal%3A%0AInputs%3A%0ADeliverable%3A%0ATimeline%3A',
  digest: '/data/daily-digest.json',
  kit: {
    name: kitName,
    download: '/downloads/' + archive,
    snippet: 'mkdir -p .claude/skills && unzip -n ' + archive + ' -d .claude/skills/',
    compatibility: [t('WorkBuddy'), t('Claude Code'), t('OpenClaw'), t('Web AI', '网页 AI')]
  },
  languages: { en: 'EN', zh: '中文' },
  faces: [
    { id: 'skills', label: t('Skills', '技能'), short: t('Agent Skills', '实战技能'), title: t('Open-Source Agent Skills', '免费实战 Skill 武器库'), accent: '#59f1d4', Icon: Layers3 },
    { id: 'kits', label: t('Kits', '工具包'), short: t('Workflow Kits', '原创工具包'), title: t('Pro Workflow Templates', '原创虚拟工具包'), accent: '#b69aff', Icon: Package },
    { id: 'apis', label: t('APIs', '接口'), short: t('AI APIs', '模型接口'), title: t('API Pricing & Free Tiers', '正规低价 API & 免费额度'), accent: '#ffbc79', Icon: CodeXml },
    { id: 'digest', label: t('Digest', '速报'), short: t('Daily Digest', '每日速报'), title: t('Daily AI Open-Source Digest', '每日 GitHub AI 开源速报'), accent: '#ff91bc', Icon: Newspaper },
    { id: 'playbooks', label: t('Playbooks', '指南'), short: t('Playbooks', '场景指南'), title: t('Use-Case Playbooks', '场景处方 & 防坑指南'), accent: '#80baff', Icon: BookOpen },
    { id: 'studio', label: t('Studio', '定制'), short: t('AI Studio', '工具定制'), title: t('Custom AI Tool Studio', '1 对 1 定制 AI 小工具'), accent: '#d6ed83', Icon: WandSparkles }
  ] satisfies Face[],
  ui: {
    heading: t('AI Skills & ', 'AI 技能与'),
    emphasis: t('Workflows', '工作流'),
    tagline: t('An open-source hub for AI agents, tools, and creator workflows.', '探索开源智能体技能、创作工具与实用工作流。'),
    hint: t('Drag to rotate · Click face to explore', '拖动旋转 · 点击任意面展开详情'),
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
    pending: t('Placeholder', '占位，暂未开放'),
    github: t('GitHub'),
    all: t('All', '全部')
  }
}
export const { faces, ui, kit } = SITE_CONFIG

export const skills = {
  lead: t('Download a portable skill and use it with your preferred agent.', '下载技能包，在你常用的智能体或网页 AI 中使用。'),
  title: t('Chinese Article Writer', '公众号与百家号写作助手'),
  desc: t('Turn a brief into a Chinese article with headline options, illustration prompts, and mobile-ready HTML.', '从选题、标题、中文初稿到封面与插图提示词，最后生成可粘贴进编辑器的排版。'),
  install: t('Quick install · Claude Code', '快速安装 · Claude Code'),
  note: t('Place the ZIP in your project root and run in Bash. For other tools, extract it and follow README_QUICKSTART.md.', '将 ZIP 放到项目根目录，在 Bash 中执行。其他工具请解压后阅读 README_QUICKSTART.md。'),
  roadmap: t('Roadmap', '开发计划'),
  upcoming: [t('Repository Change Summarizer', '代码仓库变更摘要'), t('Storyboard Planner', '分镜脚本规划师')]
}
export const kits = {
  start: t('Article workflow starter', '免费入门包 · 图文创作'),
  description: t('A reusable editorial template, image brief, and publishing checklist. Includes the Article Writer skill.', '内含写作 Skill、配图指令和移动端排版模板，可直接下载试用。'),
  en: {
    title: 'Developer workflows',
    notes: 'GitHub release notes',
    items: [
      { title: 'Pull request review', tool: 'Claude Code', template: 'Review the supplied diff against the issue. Map each requirement to a change and a test. List regressions by severity, cite file and line, and separate untested assumptions. End with the smallest reproducible check.', url: 'https://github.com/anthropics/claude-code/releases' },
      { title: 'Release handoff', tool: 'Codex', template: 'Compare the two supplied tags. Group changes by user impact, include PR references, give migration examples for breaking changes, then provide a smoke test and a rollback checklist. Flag unknowns.', url: 'https://github.com/openai/codex/releases' }
    ]
  },
  zh: {
    title: 'Pro 精选工作流',
    items: [
      { title: '长图文选题与复盘包', desc: '选题库、访谈提纲、发布清单与复盘表。' },
      { title: '短视频分镜策划包', desc: '镜头拆解表、画面提示词与素材交接清单。' }
    ],
    note: '100% 原创策划，引用的开源素材遵守各自许可证。店铺链接为占位，暂未开售。',
    stores: ['小红书店铺', '闲鱼', '爱发电'].map(name => ({ name, url: null as string | null }))
  }
}
export const pricing = {
  intro: t('Indicative only. Check current rates, quotas, and regional availability on each official site.', '仅供参考。价格、免费额度及适用地区以各平台官方说明为准。'),
  headers: [t('Provider', '服务商'), t('Best for', '擅长场景'), t('Free tier / pricing', '免费额度与计费'), t('Action', '入口')],
  visit: t('Pricing', '官网'),
  referral: t('Referral', '推广链接')
}
export const providers: Provider[] = [
  { name: t('Google AI Studio (Gemini)'), use: t('Multimodal prototypes', '多模态原型'), pricing: t('Limited free access on select models', '部分模型提供限量免费调用'), official: t('https://ai.google.dev/gemini-api/docs/pricing'), referralUrl: { en: null, zh: null } },
  { name: t('Aliyun Bailian', '阿里云百炼'), use: t('Qwen apps', '通义千问应用'), pricing: t('Pay per use, varies by model and region', '按模型与地域计费，按量付费'), official: t('https://www.alibabacloud.com/help/en/model-studio/model-pricing','https://help.aliyun.com/zh/model-studio/model-pricing'), referralUrl: { en: null, zh: null } },
  { name: t('SiliconFlow', '硅基流动'), use: t('Open models', '开源模型'), pricing: t('Usage-based inference by model', '按模型与推理用量计费'), official: t('https://www.siliconflow.com/pricing'), referralUrl: { en: null, zh: null } },
  { name: t('DeepSeek'), use: t('Code and reasoning', '编程与推理'), pricing: t('Token pricing with cached input rates', '按 Token 计费，区分缓存命中'), official: t('https://api-docs.deepseek.com/quick_start/pricing'), referralUrl: { en: null, zh: null } },
  { name: t('OpenRouter'), use: t('Model routing', '多模型路由'), pricing: t('Rate-limited free models and paid routes', '免费模型限频，可按量付费'), official: t('https://openrouter.ai/pricing'), referralUrl: { en: null, zh: null } },
  { name: t('Cloudflare Workers AI'), use: t('Edge inference', '边缘推理'), pricing: t('Daily free allocation, then usage billing on paid plans', '每日基础免费额度，付费套餐超额按量计费'), official: t('https://developers.cloudflare.com/workers-ai/platform/pricing/'), referralUrl: { en: null, zh: null } }
]
export const digest = {
  updated: t('Updated', '更新于'),
  sample: t('Sample snapshot', '示例数据'),
  loading: t('Loading repositories…', '正在加载仓库…'),
  error: t('The digest is unavailable. Check your connection and try again.', '暂时无法加载速报，请检查网络后重试。'),
  retry: t('Try again', '重试'),
  stars: t('stars', '星标')
}
export const playbooks = [
  { category: t('Writing', '写作'), title: t('Turn interviews into a first draft', '把采访录音整理成可核对的初稿'), steps: [
    t('Give the agent a transcript with speaker labels. Ask for three possible angles and a supporting quote for each.', '标出说话人，给出采访转写稿。请智能体列三个选题角度，每个角度附一句原话。'),
    t('Pick one angle. Draft around a specific moment, then compare every quotation and date with the transcript.', '选定一个角度，从具体场景起笔。定稿前逐一核对引语和日期。')
  ] },
  { category: t('Visual/Video', '视觉与视频'), title: t('Keep a character consistent across shots', '让不同镜头中的角色保持一致'), steps: [
    t('Lock the character description, light direction, and palette in a reference block. Approve one test still first.', '固定角色描述、光线方向和色板，先确认一张参考静帧。'),
    t('Reuse the block in every shot. Change only framing and action, then check the cut for matching eyelines.', '每个镜头复用同一段设定，只改景别和动作。剪辑前检查视线方向是否衔接。')
  ] },
  { category: t('Coding', '编程'), title: t('Reproduce a bug before editing', '先复现，再让智能体修复'), steps: [
    t('Write down the input, expected output, and observed failure. Ask for a minimal failing test.', '写清输入、期望结果与实际报错。让智能体先写一个能复现问题的最小测试。'),
    t('Run the test, request a focused patch, then rerun the test and the surrounding suite. Review the diff before merging.', '运行测试并要求最小改动，随后重跑该用例和相关测试，合并前检查差异。')
  ] },
  { category: t('Zero-Cost Setup', '零成本搭建'), title: t('Prototype with official free tiers', '优先用官方免费额度，避开代充与共享账号'), steps: [
    t('Open your own provider account and check model limits, data terms, and reset times. Start with a short, non-sensitive sample.', '使用本人注册的官方账号，确认模型限额、数据条款和重置时间。先用一段不敏感的样本测试。'),
    t('Use a dedicated API key. Keeping control of billing and access lets you audit usage and revoke the key when needed.', '来路不明的虚拟卡代充可能出现退款纠纷或断供，共享账号会暴露对话与密钥。使用官方 API 和独立密钥，方便查账、撤销权限。'),
    t('Keep keys out of browser code. Set a spending limit where available and stop at the free quota until you approve a budget.', '不要把密钥写进网页。能设限额就先设置，用完免费额度先暂停，核算预算后再决定是否付费。')
  ] }
]
export const studio = {
  en: {
    intro: 'Collaborate on an open-source skill, a small developer tool, or an agent workflow.',
    brief: 'Describe the task, a sample input, the output you expect, and your timeline. Leave credentials and private data out of the brief.',
    action: 'Start a project inquiry',
    repo: 'GitHub repository',
    placeholder: 'Proposed repository URL · pending publication'
  },
  zh: {
    intro: '带上一个具体任务和一份脱敏样例，先确认交付范围与报价，再开始制作。',
    tiers: [
      { title: 'Skill / 提示词工作流', price: '¥99–299', desc: '围绕一个使用场景，交付技能文件、输入样例与使用说明。' },
      { title: '轻量 AI 网页工具 / 脚本', price: '¥500+', desc: '根据流程复杂度报价，交付可运行工具、源码和部署说明。' }
    ],
    form: '飞书需求表',
    formUrl: null as string | null,
    qr: '联系二维码',
    qrSrc: null as string | null
  }
}
