"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { Carrousel } from "./Carrousel";

const REQUETE = "(min-height: 560px) and (prefers-reduced-motion: no-preference)";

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
  id,
  classeSection = "",
  largeurCarte = 22,
  largeurMobile = "w-[82%] sm:w-[22rem]",
  hautEpingle = "pt-20 lg:pt-16",
}: {
  entete: ReactNode;
  pied?: ReactNode;
  libelle: string;
  children: ReactNode;
  id?: string;
  classeSection?: string;
  /** Largeur d'une carte sur ordinateur, en rem. */
  largeurCarte?: number;
  largeurMobile?: string;
  /** Marge haute de la scène épinglée, pour passer sous les barres fixes. */
  hautEpingle?: string;
}) {
  const elements = Children.toArray(children);
  const [epingle, setEpingle] = useState(false);
  const section = useRef<HTMLElement>(null);
  const piste = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);
  const [actif, setActif] = useState(0);
  // Si les cartes ne tiennent pas dans la hauteur de l'écran, on garde le carrousel.
  const [tropHaut, setTropHaut] = useState(false);
  const scene = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia(REQUETE);
    const maj = () => {
      setTropHaut(false);
      setEpingle(mq.matches);
    };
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
      const sc = scene.current;
      if (!p || !sc) return;
      if (sc.scrollHeight > window.innerHeight + 2) {
        setTropHaut(true);
        return;
      }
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
  }, [epingle, tropHaut, elements.length]);

  if (!epingle || tropHaut) {
    return (
      <section id={id} className={`bg-nuit py-24 text-creme sm:py-32 ${classeSection}`}>
        {entete}
        <div className="mt-14">
          <Carrousel libelle={libelle} largeur={largeurMobile} sombre>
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
      id={id}
      aria-label={libelle}
      className={`relative bg-nuit text-creme ${classeSection}`}
      style={{ height: `calc(100svh + ${distance}px)` }}
    >
      <div ref={scene} className={`sticky top-0 flex min-h-[100svh] flex-col justify-center overflow-hidden pb-[4.5rem] lg:pb-2 ${hautEpingle}`}>
        {/* Sur téléphone, en-tête resserré pour que la carte tienne dans l'écran */}
        <div className="max-lg:[&_h2]:mt-0 max-lg:[&_h2]:text-3xl max-lg:[&_p:first-child]:hidden">{entete}</div>
        <div
          ref={piste}
          className="mt-6 flex w-max gap-4 will-change-transform sm:mt-8 sm:gap-6"
          style={{ paddingInline: `calc(50vw - min(${largeurCarte / 2}rem, 43vw))` }}
        >
          {elements.map((enfant, i) => (
            <div
              key={i}
              style={{ width: `min(${largeurCarte}rem, 86vw)` }}
              className={`shrink-0 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                i === actif ? "scale-100 opacity-100" : "scale-[0.92] opacity-50"
              }`}
            >
              {enfant}
            </div>
          ))}
        </div>
        <div className="mt-5 flex justify-center gap-2" aria-hidden>
          {elements.map((_, i) => (
            <span key={i} className={`h-px transition-all duration-500 ${i === actif ? "w-8 bg-cuivre" : "w-3 bg-creme/30"}`} />
          ))}
        </div>
        {pied}
      </div>
    </section>
  );
}
