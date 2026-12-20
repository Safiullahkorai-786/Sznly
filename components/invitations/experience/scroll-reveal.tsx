"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
export type ScrollRevealProps = { children: ReactNode; className?: string; delay?: number; once?: boolean; as?: "div" | "section" | "article" };
/** Progressive scroll reveal; content is visible until the observer is successfully installed. */
export function ScrollReveal({ children, className = "", delay = 0, once = true, as = "div" }: ScrollRevealProps) {
  const ref = useRef<HTMLElement>(null);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      setVisible(true); setReady(true); return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); if (once) observer.disconnect(); }
      else if (!once) setVisible(false);
    }, { threshold: 0.14, rootMargin: "0px 0px -7% 0px" });
    observer.observe(node);
    setReady(true);
    return () => observer.disconnect();
  }, [once]);
  const Component = as;
  return <Component ref={ref as never} className={`sznly-scroll-reveal ${ready ? "is-ready" : ""} ${visible ? "is-visible" : ""} ${className}`} style={{ ["--reveal-delay" as string]: `${Math.max(0, delay)}ms` }}>{children}</Component>;
}
