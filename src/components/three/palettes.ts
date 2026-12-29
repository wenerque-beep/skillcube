// Art-directed foil palettes for provider title treatments.
// Night = midnight tinted jewel base + luminous accent + pale highlight shine.
// Day   = pale warm pearl silver base + darker saturated accent + white shine.

type Palette = { base: string; accent: string; shine: string; font: string };
type Tuple = [base: string, accent: string, shine: string, nightFont: string, dayFont: string];

const PALETTES: Record<string, Tuple> = {
  "openai": ["#06140F", "#19E39B", "#CFFBEA", "Orbitron", "Orbitron"],
  "google-ai-studio": ["#0D0B2A", "#7C6BFF", "#DCD6FF", "Anton", "Anton"],
  "grok-xai": ["#0B0F14", "#8CF0FF", "#E4FAFF", "Black Ops One", "Black Ops One"],
  "anthropic": ["#1A0D06", "#E8742A", "#FFD8BC", "Bungee", "Bungee"],
  "fal": ["#12061C", "#FF4FD8", "#FFD3F5", "Bungee", "Bungee"],
  "stability": ["#070E1C", "#3FA9FF", "#CFE8FF", "Orbitron", "Orbitron"],
  "luma": ["#0E0B25", "#A98CFF", "#E9DFFF", "Bungee", "Bungee"],
  "cloudflare-workers-ai": ["#0A1109", "#F7A43B", "#FFE2B4", "Black Ops One", "Black Ops One"],
  "openrouter": ["#0B0718", "#B06BFF", "#E6D4FF", "Anton", "Anton"],
  "runway": ["#0A0D1A", "#FF6B4A", "#FFD3C4", "Anton", "Anton"],
  "aliyun-bailian": ["#0B0E1C", "#FF7A2F", "#FFD9BF", "Orbitron", "Orbitron"],
  "siliconflow": ["#06101A", "#2FD6E8", "#CDF6FB", "Orbitron", "Orbitron"],
  "jimeng": ["#150A1F", "#F26BFF", "#FBD3FF", "Bungee", "Bungee"],
  "kling": ["#0C0A1E", "#5C7CFF", "#D3DCFF", "Anton", "Anton"],
  "volcano-ark": ["#150707", "#FF3D3D", "#FFC9C9", "Black Ops One", "Black Ops One"],
  "deepseek": ["#070D26", "#4C7DFF", "#D2DEFF", "Black Ops One", "Black Ops One"],
  "opencode-go": ["#06110D", "#2BE08A", "#CFFFE4", "Orbitron", "Orbitron"],
};

// Darkened, strongly saturated accents so day titles keep contrast on pale pearl.
const DAY_ACCENTS: Record<string, string> = {
  "openai": "#047857",
  "google-ai-studio": "#5132b1",
  "grok-xai": "#0b6b7d",
  "anthropic": "#bb3907",
  "fal": "#b0177f",
  "stability": "#0b5fb8",
  "luma": "#5b2ecc",
  "cloudflare-workers-ai": "#b45309",
  "openrouter": "#6d28d9",
  "runway": "#b91c1c",
  "aliyun-bailian": "#bb3907",
  "siliconflow": "#0e7490",
  "jimeng": "#a21caf",
  "kling": "#1d4ed8",
  "volcano-ark": "#b91c1c",
  "deepseek": "#1e40af",
  "opencode-go": "#047857",
};
const FALLBACK: Tuple = ["#0A0C16", "#7FA7FF", "#DCE6FF", "Orbitron", "Orbitron"];
const FALLBACK_DAY_ACCENT = "#4338ca";

export function foil(id: string, day: boolean): Palette {
  const t = PALETTES[id] ?? FALLBACK;
  return day
    ? { base: "#F5EFE6", accent: DAY_ACCENTS[id] ?? FALLBACK_DAY_ACCENT, shine: "#FFFFFF", font: t[4] }
    : { base: t[0], accent: t[1], shine: t[2], font: t[3] };
}
