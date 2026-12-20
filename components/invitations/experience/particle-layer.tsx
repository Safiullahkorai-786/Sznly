"use client";

import { useEffect, useRef } from "react";

type ParticleKind = "petals" | "snow" | "confetti" | "sparkles";
export type ParticleLayerProps = {
  kind?: ParticleKind;
  density?: "light" | "medium" | "rich";
  className?: string;
};

/** Lightweight canvas ambience with viewport, tab-visibility and motion awareness. */
export function ParticleLayer({
  kind = "petals",
  density = "light",
  className = "",
}: ParticleLayerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const count = density === "rich" ? 54 : density === "medium" ? 32 : 16;
    let width = 0;
    let height = 0;
    let frame = 0;
    let inViewport = true;
    let lastTime = 0;

    const particles = Array.from({ length: count }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: 2 + Math.random() * 5,
      speed: 0.12 + Math.random() * 0.34,
      drift: (Math.random() - 0.5) * 0.12,
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.8,
      alpha: 0.25 + Math.random() * 0.5,
    }));

    const palette =
      kind === "snow"
        ? ["#ffffff", "#f4e9e5", "#dfeaf0"]
        : kind === "confetti"
          ? ["#d9bca7", "#b98298", "#f7f2ec", "#77657d", "#d8a84e"]
          : kind === "sparkles"
            ? ["#f7e5b7", "#d9bca7", "#ffffff"]
            : ["#d99aaa", "#b98298", "#f0c7c8", "#f7e5dd"];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const draw = (time: number) => {
      if (!inViewport || document.visibilityState === "hidden") {
        frame = 0;
        return;
      }

      const delta = Math.min((time - (lastTime || time)) / 1000, 0.04);
      lastTime = time;
      context.clearRect(0, 0, width, height);

      particles.forEach((particle, index) => {
        if (!reducedMotion.matches) {
          particle.y += particle.speed * delta;
          particle.x +=
            (particle.drift + Math.sin(time / 1500 + index) * 0.018) * delta;
          particle.rotation += particle.spin * delta;
          if (particle.y > 1.08) {
            particle.y = -0.08;
            particle.x = Math.random();
          }
          if (particle.x < -0.08) particle.x = 1.08;
          if (particle.x > 1.08) particle.x = -0.08;
        }

        context.save();
        context.translate(particle.x * width, particle.y * height);
        context.rotate(particle.rotation);
        context.globalAlpha = particle.alpha;
        context.fillStyle = palette[index % palette.length];

        if (kind === "snow" || kind === "sparkles") {
          context.beginPath();
          context.arc(0, 0, particle.size * 0.55, 0, Math.PI * 2);
          context.fill();
        } else if (kind === "confetti") {
          context.fillRect(
            -particle.size / 2,
            -particle.size,
            particle.size * 0.65,
            particle.size * 1.8,
          );
        } else {
          context.beginPath();
          context.ellipse(
            0,
            0,
            particle.size * 0.48,
            particle.size,
            0.25,
            0,
            Math.PI * 2,
          );
          context.fill();
        }
        context.restore();
      });

      if (!reducedMotion.matches) {
        frame = window.requestAnimationFrame(draw);
      }
    };

    const stop = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
    };

    const start = () => {
      if (
        !frame &&
        inViewport &&
        document.visibilityState !== "hidden" &&
        !reducedMotion.matches
      ) {
        lastTime = 0;
        frame = window.requestAnimationFrame(draw);
      }
    };

    resize();

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(resize)
        : null;
    resizeObserver?.observe(canvas);

    const onWindowResize = () => resize();
    if (!resizeObserver) window.addEventListener("resize", onWindowResize);

    const intersectionObserver =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(([entry]) => {
            inViewport = entry.isIntersecting;
            if (inViewport) start();
            else stop();
          })
        : null;
    intersectionObserver?.observe(canvas);

    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") stop();
      else start();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    const onMotionChange = () => {
      stop();
      lastTime = 0;
      if (reducedMotion.matches) {
        if (inViewport && document.visibilityState !== "hidden") draw(0);
      } else {
        start();
      }
    };

    if (typeof reducedMotion.addEventListener === "function") {
      reducedMotion.addEventListener("change", onMotionChange);
    } else {
      reducedMotion.addListener(onMotionChange);
    }

    if (reducedMotion.matches) {
      if (document.visibilityState !== "hidden") draw(0);
    } else {
      start();
    }

    return () => {
      stop();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      if (!resizeObserver) window.removeEventListener("resize", onWindowResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (typeof reducedMotion.removeEventListener === "function") {
        reducedMotion.removeEventListener("change", onMotionChange);
      } else {
        reducedMotion.removeListener(onMotionChange);
      }
    };
  }, [density, kind]);

  return (
    <canvas
      ref={canvasRef}
      className={`sznly-particle-layer ${className}`}
      aria-hidden="true"
    />
  );
}
