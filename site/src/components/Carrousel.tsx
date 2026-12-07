"use client";

import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Carrousel au défilement natif (doigt, molette, clavier), avec flèches et
 * repères. Les éléments s'accrochent en place ; celui du centre est mis en avant.
 */
export function Carrousel({
  children,
  libelle,
  largeur = "w-[82%] sm:w-[22rem]",
  sombre = false,
}: {
  children: ReactNode;
  libelle: string;
  largeur?: string;
  sombre?: boolean;
}) {
  const piste = useRef<HTMLDivElement>(null);
  const elements = Children.toArray(children);
  const [actif, setActif] = useState(0);
  const [bornes, setBornes] = useState({ debut: true, fin: false });

  const mesurer = useCallback(() => {
    const el = piste.current;
    if (!el) return;
    const centre = el.scrollLeft + el.clientWidth / 2;
    let meilleur = 0;
    let ecart = Infinity;
    Array.from(el.children).forEach((c, i) => {
      const e = c as HTMLElement;
      const d = Math.abs(e.offsetLeft + e.offsetWidth / 2 - centre);
      if (d < ecart) {
        ecart = d;
        meilleur = i;
      }
    });
    setActif(meilleur);
    setBornes({ debut: el.scrollLeft < 8, fin: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  }, []);

  useEffect(() => {
    mesurer();
    window.addEventListener("resize", mesurer);
    return () => window.removeEventListener("resize", mesurer);
  }, [mesurer]);

  const aller = (i: number) => {
    const el = piste.current;
    const cible = el?.children[Math.max(0, Math.min(elements.length - 1, i))] as HTMLElement | undefined;
    if (el && cible) el.scrollTo({ left: cible.offsetLeft - (el.clientWidth - cible.offsetWidth) / 2, behavior: "smooth" });
  };

  const fleche = `flex size-12 items-center justify-center rounded-full border transition-colors disabled:opacity-25 ${
    sombre ? "border-cuivre/50 text-or-pale hover:bg-cuivre hover:text-creme" : "border-cuivre/40 text-cuivre-fonce hover:bg-cuivre hover:text-creme"
  }`;

  return (
    <div role="region" aria-roledescription="carrousel" aria-label={libelle}>
      <div
        ref={piste}
        onScroll={mesurer}
        tabIndex={0}
        className="sans-barre flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-[9%] pb-6 outline-none sm:px-[calc(50%-11rem)]"
      >
        {elements.map((enfant, i) => (
          <div
            key={i}
            aria-roledescription="diapositive"
            aria-label={`${i + 1} sur ${elements.length}`}
            className={`${largeur} shrink-0 snap-center transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              i === actif ? "scale-100 opacity-100" : "scale-[0.92] opacity-50"
            }`}
          >
            {enfant}
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-center gap-6">
        <button type="button" onClick={() => aller(actif - 1)} disabled={bornes.debut} aria-label="Précédent" className={fleche}>
          ←
        </button>
        <div className="flex gap-2" aria-hidden>
          {elements.map((_, i) => (
            <span key={i} className={`h-px transition-all duration-500 ${i === actif ? "w-8 bg-cuivre" : `w-3 ${sombre ? "bg-creme/30" : "bg-anthracite/25"}`}`} />
          ))}
        </div>
        <button type="button" onClick={() => aller(actif + 1)} disabled={bornes.fin} aria-label="Suivant" className={fleche}>
          →
        </button>
      </div>
    </div>
  );
}
