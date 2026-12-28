import type { LucideIcon } from 'lucide-react'

export type Lang = 'en' | 'zh'
export type Localized<T = string> = Record<Lang, T>
export type FaceId = 'packs' | 'kits' | 'apis' | 'digest' | 'playbooks' | 'studio'
export type Face = {
  id: FaceId
  label: Localized
  short: Localized
  title: Localized
  accent: string
  Icon: LucideIcon
}
export type ApiTrackId = 'text' | 'image' | 'video'
export type ApiProviderEntry = {
  id: string
  color: string
  name: Localized
  use: Localized
  positioning: Localized
  verdict: Localized
  pros: Localized<string[]>
  cons: Localized<string[]>
  bestValue: Localized
  pricing: Localized
  metrics: {
    freeQuota: Localized
    directAccess: Localized
    protocol: Localized
  }
  baseUrl: string
  modelId: string
  envKey: string
  official: Localized
  referralUrl: Localized<string | null>
  badge?: Localized<string | null>
  pitfall?: Localized<string>
}
export type GachaRarity = 'celadon' | 'amber' | 'slate' | 'gold'
export type GachaAsset = {
  id: string
  rarity: GachaRarity
  kind: Localized
  title: Localized
  summary: Localized
  copyText: string
  minStreak?: number
}
export type Provider = {
  name: Localized
  use: Localized
  pricing: Localized
  official: Localized
  referralUrl: Localized<string | null>
}
export type PackCategory = 'everyday' | 'social' | 'office'
export type PackItem = {
  id: string
  code: string
  category: PackCategory
  file: string
  version: string
  href: string
  featured?: boolean
  title: Localized
  summary: Localized
  tags: Localized<string[]>
  tiers: string[]
  modules: Localized<string[]>
  tree: string[]
  install?: string
}
export type SetupCommand = {
  tool: string
  command: string
  note: Localized
}
export type PlatformCard = {
  id: string
  name: string
  tagline: string
  fit: string
  threshold: string
  checklist: string[]
  bioTemplate: string
  entryLabel: string
  url: string | null
}
export type GiscusConfig = {
  enabled: boolean
  repo: string
  repoId: string
  category: string
  categoryId: string
  mapping: string
  strict: string
  reactionsEnabled: string
  emitMetadata: string
  inputPosition: string
  lang: Localized
}
export type Digest = {
  updated: string
  sample: boolean
  entries: Array<{ repo: string; stars: number | null; language: string; summary: Localized; url: string; tag?: Localized }>
}
export type FaceProps = { lang: Lang }
export type Route = FaceProps & { face: FaceId | null }
