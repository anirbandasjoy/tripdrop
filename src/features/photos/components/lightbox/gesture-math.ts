export interface Point {
  x: number;
  y: number;
}

export interface Transform {
  scale: number;
  x: number;
  y: number;
}

export const IDENTITY: Transform = { scale: 1, x: 0, y: 0 };
export const DOUBLE_TAP_MS = 280;
const MAX_SCALE = 5;
const SWIPE_PX = 60;
const DOUBLE_TAP_SCALE = 2.5;

export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

export const pinchScale = (startScale: number, startDistance: number, currentDistance: number) =>
  Math.min(MAX_SCALE, Math.max(1, (startScale * currentDistance) / startDistance));

/** A horizontal, un-zoomed drag far enough to count as a swipe; returns direction or null. */
export function swipeDirection(dx: number, dy: number, scale: number): 1 | -1 | null {
  if (scale !== 1 || Math.abs(dx) <= SWIPE_PX || Math.abs(dx) <= Math.abs(dy)) return null;
  return dx < 0 ? 1 : -1;
}

export const toggleZoom = (current: Transform): Transform =>
  current.scale > 1 ? IDENTITY : { scale: DOUBLE_TAP_SCALE, x: 0, y: 0 };
