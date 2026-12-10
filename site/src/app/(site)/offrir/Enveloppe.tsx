"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

/**
 * La carte cadeau dans son enveloppe : au défilement, le cachet de cire saute,
 * le rabat s'ouvre et la carte sort. Tout passe par des variables CSS
 * (transform et opacity seulement) mises à jour une fois par image.
 * Si le visiteur a demandé moins d'animations, la carte est déjà sortie.
 */
export function Enveloppe() {
  const section = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const s = section.current;
    const el = scene.current;
    if (!s || !el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const borne = (x: number) => Math.min(1, Math.max(0, x));
    const phase = (p: number, de: number, a: number) => borne((p - de) / (a - de));
    const douce = (x: number) => 1 - Math.pow(1 - x, 3);

    let attente = 0;
    const maj = () => {
      attente = 0;
      const r = s.getBoundingClientRect();
      const course = r.height - window.innerHeight;
      const p = course > 0 ? borne(-r.top / course) : 1;
      const cachet = phase(p, 0.04, 0.2);
      const rabat = douce(phase(p, 0.16, 0.42));
      const carte = douce(phase(p, 0.44, 0.86));
      el.style.setProperty("--cachet", String(cachet));
      el.style.setProperty("--rabat", String(rabat));
      el.style.setProperty("--carte", String(carte));
      el.style.setProperty("--indice", String(1 - phase(p, 0, 0.08)));
      el.dataset.rabat = rabat > 0.5 ? "ouvert" : "ferme";
      el.dataset.carte = carte > 0.62 ? "sortie" : "dedans";
    };
    const demander = () => {
      if (!attente) attente = requestAnimationFrame(maj);
    };
    maj();
    window.addEventListener("scroll", demander, { passive: true });
    window.addEventListener("resize", demander);
    return () => {
      window.removeEventListener("scroll", demander);
      window.removeEventListener("resize", demander);
      cancelAnimationFrame(attente);
    };
  }, []);

  return (
    <section ref={section} className="enveloppe-section relative bg-nuit" aria-label="La carte cadeau dans son enveloppe">
      <div ref={scene} className="enveloppe-scene" data-rabat="ferme" data-carte="dedans">
        <div className="enveloppe">
          {/* Fond intérieur de l'enveloppe */}
          <div className="enveloppe-fond" />
          {/* La carte, glissée dedans */}
          <div className="enveloppe-carte">
            <Image src="/images/carte-cadeau.jpg" alt="La carte cadeau du Restaurant La Tour" fill sizes="(min-width: 640px) 520px, 85vw" className="object-cover" />
          </div>
          {/* Face avant : la poche en V */}
          <div className="enveloppe-poche" />
          {/* Rabat, recto papier et verso intérieur */}
          <div className="enveloppe-rabat">
            <div className="enveloppe-rabat-recto" />
            <div className="enveloppe-rabat-verso" />
          </div>
          {/* Cachet de cire cuivre */}
          <div className="enveloppe-cachet" aria-hidden="true">
            <span className="titre">LT</span>
          </div>
        </div>
        <p className="enveloppe-indice capitales text-[0.65rem] text-creme/60" aria-hidden="true">
          Faites défiler pour l’ouvrir
        </p>
      </div>
    </section>
  );
}
