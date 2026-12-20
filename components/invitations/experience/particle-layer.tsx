"use client";
import { useEffect, useRef } from "react";
type ParticleKind = "petals" | "snow" | "confetti" | "sparkles";
type ParticleLayerProps = { kind?: ParticleKind; density?: "light" | "medium" | "rich"; className?: string };
/** Lightweight canvas ambience; pauses off-screen and respects reduced motion. */
export function ParticleLayer({ kind = "petals", density = "light", className = "" }: ParticleLayerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current; const context = canvas?.getContext("2d", { alpha: true }); if (!canvas || !context) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const count = density === "rich" ? 54 : density === "medium" ? 32 : 16;
    let width = 0, height = 0, frame = 0, visible = true, lastTime = 0;
    const particles = Array.from({ length: count }, () => ({ x: Math.random(), y: Math.random(), size: 2 + Math.random() * 5, speed: 0.12 + Math.random() * 0.34, drift: (Math.random() - 0.5) * 0.12, rotation: Math.random() * Math.PI, spin: (Math.random() - 0.5) * 0.8, alpha: 0.25 + Math.random() * 0.5 }));
    const palette = kind === "snow" ? ["#ffffff", "#f4e9e5", "#dfeaf0"] : kind === "confetti" ? ["#d9bca7", "#b98298", "#f7f2ec", "#77657d", "#d8a84e"] : kind === "sparkles" ? ["#f7e5b7", "#d9bca7", "#ffffff"] : ["#d99aaa", "#b98298", "#f0c7c8", "#f7e5dd"];
    const resize = () => { const rect = canvas.getBoundingClientRect(); const ratio = Math.min(window.devicePixelRatio || 1, 1.5); width = rect.width; height = rect.height; canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio); context.setTransform(ratio, 0, 0, ratio, 0, 0); };
    const draw = (time: number) => {
      if (!visible) { frame = 0; return; } const delta = Math.min((time - (lastTime || time)) / 1000, 0.04); lastTime = time; context.clearRect(0, 0, width, height);
      particles.forEach((p, index) => {
        if (!reducedMotion.matches) { p.y += p.speed * delta; p.x += (p.drift + Math.sin(time / 1500 + index) * 0.018) * delta; p.rotation += p.spin * delta; if (p.y > 1.08) { p.y = -0.08; p.x = Math.random(); } if (p.x < -0.08) p.x = 1.08; if (p.x > 1.08) p.x = -0.08; }
        context.save(); context.translate(p.x * width, p.y * height); context.rotate(p.rotation); context.globalAlpha = p.alpha; context.fillStyle = palette[index % palette.length];
        if (kind === "snow" || kind === "sparkles") { context.beginPath(); context.arc(0, 0, p.size * 0.55, 0, Math.PI * 2); context.fill(); }
        else if (kind === "confetti") context.fillRect(-p.size / 2, -p.size, p.size * 0.65, p.size * 1.8);
        else { context.beginPath(); context.ellipse(0, 0, p.size * 0.48, p.size, 0.25, 0, Math.PI * 2); context.fill(); } context.restore();
      });
      if (!reducedMotion.matches) frame = window.requestAnimationFrame(draw);
    };
    resize(); const resizeObserver = new ResizeObserver(resize); resizeObserver.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible && !frame && !reducedMotion.matches) frame = window.requestAnimationFrame(draw); if (!visible && frame) { window.cancelAnimationFrame(frame); frame = 0; } });
    visibility.observe(canvas);
    const onMotionChange = () => { if (frame) window.cancelAnimationFrame(frame); frame = 0; lastTime = 0; if (visible && !reducedMotion.matches) frame = window.requestAnimationFrame(draw); else if (visible) draw(0); };
    reducedMotion.addEventListener("change", onMotionChange); if (reducedMotion.matches) draw(0); else frame = window.requestAnimationFrame(draw);
    return () => { if (frame) window.cancelAnimationFrame(frame); resizeObserver.disconnect(); visibility.disconnect(); reducedMotion.removeEventListener("change", onMotionChange); };
  }, [density, kind]);
  return <canvas ref={canvasRef} className={\`sznly-particle-layer \${className}\`} aria-hidden="true" />;
}
