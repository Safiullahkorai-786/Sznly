"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";

export type GestureDirection = "left" | "right" | "up" | "down";
export export type GestureAxis = "horizontal" | "vertical" | "both";

export type GestureSurfaceProps = {
  children: ReactNode;
  onSwipe?: (direction: GestureDirection) => void;
  /** Normalized 0..1 progress for a downward pull on a dedicated vertical handle. */
  onDragProgress?: (progress: number) => void;
  threshold?: number;
  axis?: GestureAxis;
  className?: string;
  label?: string;
};

/**
 * Low-level pointer primitive for swipes, pulls, ribbons and ticket tears.
 * It deliberately does not pretend to be a button: consumers must provide a
 * visible tap/keyboard alternative for any meaningful action.
 */
export function GestureSurface({
  children,
  onSwipe,
  onDragProgress,
  threshold = 64,
  axis = "horizontal",
  className = "",
  label = "Interactive gesture area",
}: GestureSurfaceProps) {
  const start = useRef<{ x: number; y: number; pointerId: number } | null>(null);
  const lockedAxis = useRef<"x" | "y" | null>(null);
  const safeThreshold = Number.isFinite(threshold) ? Math.max(1, threshold) : 64;

  const reset = () => {
    start.current = null;
    lockedAxis.current = null;
    onDragProgress?.(0);
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;
    if (start.current) return;

    start.current = {
      x: event.clientX,
      y: event.clientY,
      pointerId: event.pointerId,
    };
    lockedAxis.current = null;

    // Pointer capture keeps a drag coherent when the pointer leaves the handle.
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Some embedded browsers can reject capture; pointer events still work in-place.
    }
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const origin = start.current;
    if (!origin || origin.pointerId !== event.pointerId) return;

    const dx = event.clientX - origin.x;
    const dy = event.clientY - origin.y;

    if (!lockedAxis.current && Math.max(Math.abs(dx), Math.abs(dy)) > 8) {
      lockedAxis.current = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    }

    if (lockedAxis.current === "y" && axis !== "horizontal") {
      onDragProgress?.(Math.max(0, Math.min(1, dy / safeThreshold)));
    }
  };

  const finish = (event: PointerEvent<HTMLDivElement>) => {
    const origin = start.current;
    if (!origin || origin.pointerId !== event.pointerId) return;

    const dx = event.clientX - origin.x;
    const dy = event.clientY - origin.y;
    const detectedAxis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    const permitted =
      axis === "both" ||
      (axis === "horizontal" && detectedAxis === "x") ||
      (axis === "vertical" && detectedAxis === "y");

    if (permitted && Math.max(Math.abs(dx), Math.abs(dy)) >= safeThreshold) {
      onSwipe?.(
        detectedAxis === "x"
          ? dx < 0 ? "left" : "right"
          : dy < 0 ? "up" : "down",
      );
    }

    reset();
  };

  const cancel = (event: PointerEvent<HTMLDivElement>) => {
    if (start.current?.pointerId !== event.pointerId) return;
    reset();
  };

  return (
    <div
      className={`sznly-gesture-surface ${className}`}
      role="group"
      aria-label={label}
      style={{
        touchAction:
          axis === "vertical" ? "pan-x" : axis === "both" ? "none" : "pan-y",
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={finish}
      onPointerCancel={cancel}
      onLostPointerCapture={cancel}
    >
      {children}
    </div>
  );
}
