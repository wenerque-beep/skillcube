import type { LucideIcon } from 'lucide-react'

export type Lang = 'en' | 'zh'
export type Localized<T = string> = Record<Lang, T>
export type FaceId = 'skills' | 'kits' | 'apis' | 'digest' | 'playbooks' | 'studio'
export type Face = {
  id: FaceId
  label: Localized
  short: Localized
  title: Localized
  accent: string
  Icon: LucideIcon
}
export type Provider = {
  name: Localized
  use: Localized
  pricing: Localized
  official: Localized
  referralUrl: Localized<string | null>
}
export type Digest = {
  updated: string
  sample: boolean
  entries: Array<{ repo: string; stars: number; language: string; summary: Localized; url: string }>
}
export type FaceProps = { lang: Lang }
export type Route = FaceProps & { face: FaceId | null }
