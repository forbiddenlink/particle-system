import { describe, expect, it } from "vitest";
import {
  ACCENT_C,
  ACCENT_L,
  FALLBACK_ACCENT,
  INSTALL_SNIPPET,
  PRESET_HUES,
  contrastRatio,
  oklchToHex,
} from "./accent.js";

const GRAPHITE = "#0c0d0f";
const PANEL = "#15171a";

describe("preset accent", () => {
  it("gives every preset frame a hue", () => {
    expect(Object.keys(PRESET_HUES)).toHaveLength(12);
  });

  it("keeps every preset accent at 4.5:1 on graphite and on the panel", () => {
    for (const [name, hue] of Object.entries(PRESET_HUES)) {
      const hex = oklchToHex(ACCENT_L, ACCENT_C, hue);
      expect(contrastRatio(hex, GRAPHITE), name).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(hex, PANEL), name).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("keeps the fallback accent readable", () => {
    expect(contrastRatio(FALLBACK_ACCENT, PANEL)).toBeGreaterThanOrEqual(4.5);
  });

  it("holds the brief text pairs above 4.5:1", () => {
    expect(contrastRatio("#e7e8e4", GRAPHITE)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio("#8c9096", GRAPHITE)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio("#8c9096", PANEL)).toBeGreaterThanOrEqual(4.5);
  });
});

describe("install snippet", () => {
  it("names the published package", () => {
    expect(INSTALL_SNIPPET).toBe("pnpm add @nova-particles/core three");
  });
});
