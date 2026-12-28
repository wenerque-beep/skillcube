import {
  siAlibabacloud,
  siAnthropic,
  siBytedance,
  siCloudflare,
  siDeepseek,
  siGooglegemini,
  siKuaishou,
  siOpenrouter,
  siX
} from 'simple-icons'

export type BrandIconSpec = {
  path: string
  hex: string
  title: string
}

const FALLBACK_PATHS: Record<string, BrandIconSpec> = {
  openai: {
    title: 'OpenAI',
    hex: '10A37F',
    path: 'M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.493zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 5.46a.795.795 0 0 0-.393.681zm1.097-2.365 2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z'
  },
  siliconflow: {
    title: 'SiliconFlow',
    hex: '6B5CFF',
    path: 'M12 2 3 7v10l9 5 9-5V7l-9-5zm0 2.6L18.4 8 12 11.4 5.6 8 12 4.6zM5.2 10.1l5.8 3.2v6.1l-5.8-3.2v-6.1zm13.6 0v6.1L13 19.4v-6.1l5.8-3.2z'
  },
  'opencode-go': {
    title: 'OpenCode',
    hex: '22C55E',
    path: 'M9.4 16.6 4.8 12l4.6-4.6L8 6l-6 6 6 6 1.4-1.4zm5.2 0L19.2 12l-4.6-4.6L16 6l6 6-6 6-1.4-1.4z'
  },
  fal: {
    title: 'fal.ai',
    hex: 'A855F7',
    path: 'M15.4 2 4 13.4h7l-2.4 8.6L20 10.6h-7L15.4 2z'
  },
  stability: {
    title: 'Stability AI',
    hex: '8B5CF6',
    path: 'M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 4a6 6 0 1 1-6 6 6 6 0 0 1 6-6zm0 3a3 3 0 1 0 3 3 3 3 0 0 0-3-3z'
  },
  runway: {
    title: 'Runway',
    hex: '334155',
    path: 'M3 6h18v12H3V6zm2 2v8h14V8H5zm4 1.5L16 12l-7 2.5v-5z'
  },
  luma: {
    title: 'Luma',
    hex: '06B6D4',
    path: 'M12 2 3 7.2v9.6L12 22l9-5.2V7.2L12 2zm0 3.2 5.8 3.3L12 11.8 6.2 8.5 12 5.2zm-6.8 5.1 5.9 3.4v6l-5.9-3.4v-6zm13.6 0v6l-5.9 3.4v-6l5.9-3.4z'
  }
}

export function getBrandIcon(providerId: string): BrandIconSpec {
  switch (providerId) {
    case 'aliyun-bailian':
      return { path: siAlibabacloud.path, hex: siAlibabacloud.hex, title: siAlibabacloud.title }
    case 'deepseek':
      return { path: siDeepseek.path, hex: siDeepseek.hex, title: siDeepseek.title }
    case 'volcano-ark':
    case 'jimeng':
      return { path: siBytedance.path, hex: siBytedance.hex, title: siBytedance.title }
    case 'kling':
      return { path: siKuaishou.path, hex: siKuaishou.hex, title: siKuaishou.title }
    case 'grok-xai':
      return { path: siX.path, hex: '111827', title: 'xAI' }
    case 'openrouter':
      return { path: siOpenrouter.path, hex: '6366F1', title: siOpenrouter.title }
    case 'google-ai-studio':
      return { path: siGooglegemini.path, hex: siGooglegemini.hex, title: siGooglegemini.title }
    case 'cloudflare-workers-ai':
      return { path: siCloudflare.path, hex: siCloudflare.hex, title: siCloudflare.title }
    case 'anthropic':
      return { path: siAnthropic.path, hex: 'D97757', title: siAnthropic.title }
    default:
      return FALLBACK_PATHS[providerId] ?? FALLBACK_PATHS.openai
  }
}

/**
 * Draws an official SVG path scaled into a Canvas2D context (for crisp Three.js drum faceplates).
 */
export function drawBrandIconOnCanvas(
  ctx: CanvasRenderingContext2D,
  providerId: string,
  x: number,
  y: number,
  size: number,
  color: string
) {
  const icon = getBrandIcon(providerId)
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size / 24, size / 24)
  ctx.fillStyle = color
  const p = new Path2D(icon.path)
  ctx.fill(p)
  ctx.restore()
}
