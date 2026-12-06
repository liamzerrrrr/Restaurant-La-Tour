"use client";

import { useActionState } from "react";
import { enregistrerReglages, type EtatAction } from "../actions";
import type { Reglages } from "@/lib/reglages";

export function FormReglages({ reglages }: { reglages: Reglages }) {
  const [etat, action, enCours] = useActionState<EtatAction, FormData>(enregistrerReglages, {});
  const lignes = [0, 1, 2, 3].map((i) => reglages.raccourcis[i] ?? { libelle: "", euros: 0 });

  return (
    <form action={action} className="mt-8 space-y-8 bg-white p-6 sm:p-8">
      <label className="flex items-start gap-3">
        <input type="checkbox" name="ventesOuvertes" defaultChecked={reglages.ventesOuvertes} className="mt-1 size-5 accent-cuivre" />
        <span>
          <span className="block">Vente en ligne ouverte</span>
          <span className="text-sm text-anthracite/70">Décochez pour suspendre la vente (fermeture annuelle, par exemple). La page invite alors à appeler.</span>
        </span>
      </label>

      <fieldset className="grid gap-4 sm:grid-cols-3">
        <legend className="mb-3 text-lg">Montants et validité</legend>
        <div>
          <label htmlFor="min" className="mb-1.5 block text-sm">
            Minimum (€)
          </label>
          <input id="min" name="min" type="number" min={5} step={1} required defaultValue={reglages.montantMinEuros} className="champ" />
        </div>
        <div>
          <label htmlFor="max" className="mb-1.5 block text-sm">
            Maximum (€)
          </label>
          <input id="max" name="max" type="number" max={2000} step={1} required defaultValue={reglages.montantMaxEuros} className="champ" />
        </div>
        <div>
          <label htmlFor="duree" className="mb-1.5 block text-sm">
            Validité (mois)
          </label>
          <input id="duree" name="duree" type="number" min={1} max={60} required defaultValue={reglages.dureeValiditeMois} className="champ" />
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-1 text-lg">Montants proposés en un clic</legend>
        <p className="mb-4 text-sm text-anthracite/70">Les prix des menus pour deux, par exemple. À mettre à jour quand la carte change. Laissez une ligne vide pour la retirer.</p>
        <div className="space-y-3">
          {lignes.map((r, i) => (
            <div key={i} className="grid grid-cols-[1fr_7rem] gap-3">
              <label className="sr-only" htmlFor={`libelle${i}`}>
                Libellé {i + 1}
              </label>
              <input id={`libelle${i}`} name={`libelle${i}`} maxLength={40} defaultValue={r.libelle} placeholder="Libellé" className="champ" />
              <label className="sr-only" htmlFor={`euros${i}`}>
                Montant {i + 1} en euros
              </label>
              <input
                id={`euros${i}`}
                name={`euros${i}`}
                inputMode="decimal"
                defaultValue={r.euros ? r.euros.toFixed(2).replace(".", ",") : ""}
                placeholder="0,00"
                className="champ text-right"
              />
            </div>
          ))}
        </div>
      </fieldset>

      {(etat.erreur || etat.info) && (
        <p role={etat.erreur ? "alert" : "status"} className={etat.erreur ? "text-alerte" : "text-ok"}>
          {etat.erreur ?? etat.info}
        </p>
      )}
      <button className="btn" disabled={enCours}>
        {enCours ? "Enregistrement…" : "Enregistrer"}
      </button>
    </form>
  );
}
