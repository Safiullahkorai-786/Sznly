"use client";
import { useRef, type PointerEvent, type ReactNode } from "react";
export type GestureDirection = "left" | "right" | "up" | "down";
type GestureSurfaceProps = { children: ReactNode; onSwipe?: (direction: GestureDirection) => void; onDragProgress?: (progress: number) => void; threshold?: number; className?: string; label?: string };
/** Directional pointer primitive. Does not pre-empt normal vertical page scrolling. */
export function GestureSurface({ children, onSwipe, onDragProgress, threshold = 64, className = "", label = "Interactive gesture area" }: GestureSurfaceProps) {
  const start = useRef<{ x: number; y: number; pointerId: number } | null>(null); const axis = useRef<"x" | "y" | null>(null);
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => { if (event.pointerType === "mouse" && event.button !== 0) return; start.current = { x: event.clientX, y: event.clientY, pointerId: event.pointerId }; axis.current = null; };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => { if (!start.current || start.current.pointerId !== event.pointerId) return; const dx = event.clientX - start.current.x, dy = event.clientY - start.current.y; if (!axis.current && Math.max(Math.abs(dx), Math.abs(dy)) > 8) axis.current = Math.abs(dx) > Math.abs(dy) ? "x" : "y"; if (axis.current === "y") onDragProgress?.(Math.max(0, Math.min(1, dy / threshold))); };
  const finish = (event: PointerEvent<HTMLDivElement>) => { if (!start.current || start.current.pointerId !== event.pointerId) return; const dx = event.clientX - start.current.x, dy = event.clientY - start.current.y; if (Math.max(Math.abs(dx), Math.abs(dy)) >= threshold) onSwipe?.(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? "left" : "right") : (dy < 0 ? "up" : "down")); start.current = null; axis.current = null; onDragProgress?.(0); };
  return <div className={\`sznly-gesture-surface \${className}\`} aria-label={label} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={finish} onPointerCancel={finish}>{children}</div>;
}
