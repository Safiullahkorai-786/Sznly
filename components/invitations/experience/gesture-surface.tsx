"use client";
import { useRef, type PointerEvent, type ReactNode } from "react";

export type GestureDirection = "left" | "right" | "up" | "down";
export type GestureAxis = "horizontal" | "vertical" | "both";
type GestureSurfaceProps = {
  children: ReactNode;
  onSwipe?: (direction: GestureDirection) => void;
  onDragProgress?: (progress: number) => void;
  threshold?: number;
  axis?: GestureAxis;
  className?: string;
  label?: string;
};

/**
 * Pointer gesture primitive for swipe, pull, ribbon and tear interactions.
 * Horizontal mode keeps native vertical scrolling. Vertical mode is intended
 * for a dedicated handle, so the rest of the page remains naturally scrollable.
 */
export function GestureSurface({
  children, onSwipe, onDragProgress, threshold = 64, axis = "horizontal",
  className = "", label = "Interactive gesture area",
}: GestureSurfaceProps) {
  const start = useRef<{ x: number; y: number; pointerId: number } | null>(null);
  const lockedAxis = useRef<"x" | "y" | null>(null);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    start.current = { x: event.clientX, y: event.clientY, pointerId: event.pointerId };
    lockedAxis.current = null;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!start.current || start.current.pointerId !== event.pointerId) return;
    const dx = event.clientX - start.current.x;
    const dy = event.clientY - start.current.y;
    if (!lockedAxis.current && Math.max(Math.abs(dx), Math.abs(dy)) > 8) {
      lockedAxis.current = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    }
    if (lockedAxis.current === "y" && axis !== "horizontal") {
      onDragProgress?.(Math.max(0, Math.min(1, dy / threshold)));
    }
  };

  const finish = (event: PointerEvent<HTMLDivElement>) => {
    if (!start.current || start.current.pointerId !== event.pointerId) return;
    const dx = event.clientX - start.current.x;
    const dy = event.clientY - start.current.y;
    const detectedAxis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    const permitted = axis === "both" || (axis === "horizontal" && detectedAxis === "x") || (axis === "vertical" && detectedAxis === "y");
    if (permitted && Math.max(Math.abs(dx), Math.abs(dy)) >= threshold) {
      onSwipe?.(detectedAxis === "x" ? (dx < 0 ? "left" : "right") : (dy < 0 ? "up" : "down"));
    }
    start.current = null;
    lockedAxis.current = null;
    onDragProgress?.(0);
  };

  const cancel = (event: PointerEvent<HTMLDivElement>) => {
    if (!start.current || start.current.pointerId !== event.pointerId) return;
    start.current = null;
    lockedAxis.current = null;
    onDragProgress?.(0);
  };

  return (
    <div
      className={`sznly-gesture-surface ${className}`}
      aria-label={label}
      style={{ touchAction: axis === "vertical" ? "pan-x" : axis === "both" ? "none" : "pan-y" }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={finish}
      onPointerCancel={cancel}
    >
      {children}
    </div>
  );
}
