"use client";

import { useRef, useState, type PointerEvent } from "react";
import {
  distance,
  DOUBLE_TAP_MS,
  IDENTITY,
  pinchScale,
  swipeDirection,
  toggleZoom,
  type Point,
  type Transform,
} from "@/features/photos/components/lightbox/gesture-math";

/**
 * Pointer-event gestures for the viewer: pinch-to-zoom, pan while zoomed, double-tap/click
 * zoom, and horizontal swipe navigation when not zoomed.
 */
export function useZoomPan(onSwipe: (direction: 1 | -1) => void) {
  const [transform, setTransform] = useState<Transform>(IDENTITY);
  const [gesturing, setGesturing] = useState(false);
  const pointers = useRef(new Map<number, Point>());
  const g = useRef({
    startDistance: 0,
    startScale: 1,
    start: { x: 0, y: 0 },
    origin: { x: 0, y: 0 },
    lastTap: 0,
    moved: false,
  });

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    setGesturing(true);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    Object.assign(g.current, {
      moved: false,
      start: { x: event.clientX, y: event.clientY },
      origin: { x: transform.x, y: transform.y },
    });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      Object.assign(g.current, { startDistance: distance(a, b), startScale: transform.scale });
    }
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const state = g.current;
    const dx = event.clientX - state.start.x;
    const dy = event.clientY - state.start.y;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) state.moved = true;
    if (pointers.current.size === 2 && state.startDistance > 0) {
      const [a, b] = [...pointers.current.values()];
      const scale = pinchScale(state.startScale, state.startDistance, distance(a, b));
      setTransform((current) => ({ ...current, scale }));
    } else if (pointers.current.size === 1 && transform.scale > 1) {
      setTransform((current) => ({ ...current, x: state.origin.x + dx, y: state.origin.y + dy }));
    }
  };

  const onPointerUp = (event: PointerEvent<HTMLElement>) => {
    const wasPinch = pointers.current.size === 2;
    pointers.current.delete(event.pointerId);
    if (pointers.current.size === 0) setGesturing(false);
    const state = g.current;
    if (wasPinch) {
      if (transform.scale <= 1.02) setTransform(IDENTITY);
      return;
    }
    const direction = state.moved
      ? swipeDirection(event.clientX - state.start.x, event.clientY - state.start.y, transform.scale)
      : null;
    if (direction) return onSwipe(direction);
    if (state.moved) return;
    const now = Date.now();
    if (now - state.lastTap < DOUBLE_TAP_MS) {
      state.lastTap = 0;
      setTransform(toggleZoom);
    } else {
      state.lastTap = now;
    }
  };

  const style = {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${transform.scale})`,
    transition: gesturing ? "none" : "transform 180ms ease-out",
  };
  return {
    style,
    zoomed: transform.scale > 1,
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp },
  };
}
