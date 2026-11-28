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
/** Pull-down distance that closes the viewer. */
export const DISMISS_PX = 110;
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

export const transformStyle = (transform: Transform, gesturing: boolean) => ({
  transform: `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${transform.scale})`,
  transition: gesturing ? "none" : "transform 180ms ease-out",
});

/** 0 → 1 while pulling down to dismiss, used to fade the photo out. */
export const dismissProgress = (transform: Transform) =>
  transform.scale === 1 ? Math.min(1, Math.max(0, transform.y) / (DISMISS_PX * 2)) : 0;
