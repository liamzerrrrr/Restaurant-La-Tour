"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Fait apparaître doucement son contenu quand il entre à l'écran. */
export function Apparition({ children, className = "", delai = 0 }: { children: ReactNode; className?: string; delai?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add("visible");
          obs.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return (
    <div ref={ref} className={`apparition ${className}`} style={delai ? { transitionDelay: `${delai}ms` } : undefined}>
      {children}
    </div>
  );
}
