/**
 * Per-preset accent. The interface takes its colour from the active effect:
 * every frame in the strip carries an OKLCH hue, held at one lightness and
 * chroma so the accent keeps contrast on the graphite surfaces.
 */
export const ACCENT_L = 0.82;
export const ACCENT_C = 0.16;
export const FALLBACK_ACCENT = "#e8e8e8";
export const INSTALL_SNIPPET = "pnpm add @nova-particles/core three";

/** OKLCH hue (degrees) per frame, keyed by the preset button id suffix. */
export const PRESET_HUES: Record<string, number> = {
  default: 124,
  fireworks: 55,
  nebula: 305,
  lightning: 215,
  portal: 275,
  fireflies: 105,
  snowfall: 235,
  energy: 190,
  toxic: 140,
  blackhole: 20,
  aurora: 165,
  supernova: 35,
};

function linearToByte(v: number): number {
  const c = Math.min(1, Math.max(0, v));
  const s = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
  return Math.round(s * 255);
}

function oklchToLinear(l: number, c: number, hue: number): [number, number, number] {
  const h = (hue * Math.PI) / 180;
  const a = c * Math.cos(h);
  const b = c * Math.sin(h);
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ];
}

/** OKLCH to sRGB hex. Chroma is reduced until the colour fits the sRGB gamut. */
export function oklchToHex(l: number, c: number, hue: number): string {
  let chroma = c;
  let rgb = oklchToLinear(l, chroma, hue);
  while (chroma > 0 && rgb.some((v) => v < -0.0005 || v > 1.0005)) {
    chroma -= 0.005;
    rgb = oklchToLinear(l, Math.max(chroma, 0), hue);
  }
  return `#${rgb.map((v) => linearToByte(v).toString(16).padStart(2, "0")).join("")}`;
}

function luminance(hex: string): number {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
    .map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    })
    .reduce((acc, v, i) => acc + v * [0.2126, 0.7152, 0.0722][i], 0);
}

/** WCAG contrast ratio of two #rrggbb colours. */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
