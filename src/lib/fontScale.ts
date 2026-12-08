/** Reader text-size steps for article pages, in pixels: 18px up to 36px for older readers. */
export const FONT_SIZES_PX = [18, 20, 22, 24, 26, 28, 30, 32, 34, 36] as const;
export const DEFAULT_FONT_LEVEL = 1; // 20px
const BASE_PX = FONT_SIZES_PX[DEFAULT_FONT_LEVEL];

/** Headlines grow at 40% of the body rate so long Nepali titles never take over the screen. */
export const TITLE_FOLLOW = 0.4;

export const clampFontLevel = (level: number) =>
  Math.min(FONT_SIZES_PX.length - 1, Math.max(0, Math.round(Number.isFinite(level) ? level : DEFAULT_FONT_LEVEL)));

/** Body text size in px for a level. */
export const bodyPx = (level: number) => FONT_SIZES_PX[clampFontLevel(level)] ?? BASE_PX;

/** Body size relative to the default step. */
export const bodyScale = (level: number) => Math.round((bodyPx(level) / BASE_PX) * 1000) / 1000;

export const titleScale = (level: number) => {
  const s = 1 + (bodyScale(level) - 1) * TITLE_FOLLOW;
  return Math.round(s * 1000) / 1000;
};
