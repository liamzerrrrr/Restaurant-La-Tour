"use client";

import { useState } from "react";
import { VINS, prix } from "@/contenu/carte";

/** La carte des vins par couleur, en onglets : on choisit, on ne fait pas défiler 60 lignes. */
export function OngletsVins() {
  const [actif, setActif] = useState(0);
  const couleur = VINS[actif];

  return (
    <div>
      <div role="tablist" aria-label="Couleur" className="sans-barre -mx-5 flex justify-start gap-2 overflow-x-auto px-5 sm:justify-center">
        {VINS.map((c, i) => (
          <button
            key={c.couleur}
            type="button"
            role="tab"
            id={`onglet-vin-${i}`}
            aria-selected={i === actif}
            aria-controls="panneau-vins"
            onClick={() => setActif(i)}
            className={`capitales shrink-0 rounded-full border px-5 py-2.5 text-xs transition-colors ${
              i === actif ? "border-cuivre bg-cuivre text-white" : "border-white/15 text-white/70 hover:border-cuivre hover:text-white"
            }`}
          >
            {c.couleur}
          </button>
        ))}
      </div>

      <div id="panneau-vins" role="tabpanel" aria-labelledby={`onglet-vin-${actif}`} key={couleur.couleur} className="mt-14 grid animate-[fondu_0.6s_ease] gap-x-16 gap-y-12 md:grid-cols-2">
        {couleur.appellations.map((a) => (
          <div key={a.nom || couleur.couleur}>
            {a.nom && <p className="capitales text-xs text-or">{a.nom}</p>}
            <ul className="mt-4 space-y-6">
              {a.vins.map((v) => (
                <li key={v.nom + (v.domaine ?? "")} className="puce">
                  <div className="flex items-baseline gap-3">
                    <p className="flex-1">
                      <span className="capitales text-[0.95rem] text-white">{v.nom}</span>
                      {v.mention && <span className="ml-2 text-[0.65rem] tracking-widest text-white/45">{v.mention}</span>}
                    </p>
                    <p className="shrink-0 whitespace-nowrap tabular-nums text-or-pale">
                      {v.prix50 && <span className="mr-3 text-sm text-white/50">50 cl {prix(v.prix50)}</span>}
                      {prix(v.prix)}
                    </p>
                  </div>
                  {v.domaine && <p className="titre mt-0.5 text-lg italic text-white/80">{v.domaine}</p>}
                  {(v.cepages || v.notes) && (
                    <p className="mt-1 text-sm leading-relaxed text-white/55">
                      {v.cepages}
                      {v.cepages && v.notes ? " · " : ""}
                      {v.notes}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
