"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { Carrousel } from "./Carrousel";

const REQUETE = "(min-width: 1024px) and (min-height: 720px) and (prefers-reduced-motion: no-preference)";

/**
 * Sur grand écran, la section reste épinglée et les cartes défilent
 * horizontalement au fil du scroll. Sur mobile, ou si les animations sont
 * réduites, on garde le carrousel au doigt.
 */
export function DefilementMenus({
  entete,
  pied,
  libelle,
  children,
}: {
  entete: ReactNode;
  pied: ReactNode;
  libelle: string;
  children: ReactNode;
}) {
  const elements = Children.toArray(children);
  const [epingle, setEpingle] = useState(false);
  const section = useRef<HTMLElement>(null);
  const piste = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);
  const [actif, setActif] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia(REQUETE);
    const maj = () => setEpingle(mq.matches);
    maj();
    mq.addEventListener("change", maj);
    return () => mq.removeEventListener("change", maj);
  }, []);

  useEffect(() => {
    if (!epingle) return;
    let image = 0;
    let dist = 0;
    const mesurer = () => {
      const p = piste.current;
      if (!p) return;
      dist = Math.max(0, p.scrollWidth - window.innerWidth);
      setDistance(dist);
      suivre();
    };
    const suivre = () => {
      const s = section.current;
      const p = piste.current;
      if (!s || !p || dist === 0) return;
      const avance = Math.min(1, Math.max(0, -s.getBoundingClientRect().top / dist));
      p.style.transform = `translate3d(${-avance * dist}px,0,0)`;
      setActif(Math.round(avance * (elements.length - 1)));
    };
    const auScroll = () => {
      cancelAnimationFrame(image);
      image = requestAnimationFrame(suivre);
    };
    mesurer();
    window.addEventListener("scroll", auScroll, { passive: true });
    window.addEventListener("resize", mesurer);
    return () => {
      cancelAnimationFrame(image);
      window.removeEventListener("scroll", auScroll);
      window.removeEventListener("resize", mesurer);
    };
  }, [epingle, elements.length]);

  if (!epingle) {
    return (
      <section className="bg-nuit py-24 text-creme sm:py-32">
        {entete}
        <div className="mt-14">
          <Carrousel libelle={libelle} sombre>
            {children}
          </Carrousel>
        </div>
        {pied}
      </section>
    );
  }

  return (
    <section
      ref={section}
      aria-label={libelle}
      className="relative bg-nuit text-creme"
      style={{ height: `calc(100vh + ${distance}px)` }}
    >
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden pt-16">
        {entete}
        <div ref={piste} className="mt-10 flex w-max gap-6 px-[calc(50vw-11rem)] will-change-transform">
          {elements.map((enfant, i) => (
            <div
              key={i}
              className={`w-[22rem] shrink-0 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                i === actif ? "scale-100 opacity-100" : "scale-[0.92] opacity-50"
              }`}
            >
              {enfant}
            </div>
          ))}
        </div>
        <div className="mt-8 flex justify-center gap-2" aria-hidden>
          {elements.map((_, i) => (
            <span key={i} className={`h-px transition-all duration-500 ${i === actif ? "w-8 bg-cuivre" : "w-3 bg-creme/30"}`} />
          ))}
        </div>
        {pied}
      </div>
    </section>
  );
}
