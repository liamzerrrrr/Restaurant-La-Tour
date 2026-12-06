"use client";

import { useActionState, useState } from "react";
import { creerBonSurPlace, type EtatSurPlace } from "../actions";
import type { Raccourci } from "@/lib/reglages";

export function FormulaireSurPlace({ raccourcis }: { raccourcis: Raccourci[] }) {
  const [etat, action, enCours] = useActionState<EtatSurPlace, FormData>(creerBonSurPlace, {});
  const [montant, setMontant] = useState("");
  const [papier, setPapier] = useState(false);
  const [envoyer, setEnvoyer] = useState(true);
  const err = (c: string) =>
    etat.champs?.[c] ? (
      <p id={`erreur-${c}`} className="mt-1 text-sm text-alerte">
        {etat.champs[c]}
      </p>
    ) : null;

  return (
    <form action={action} className="mt-8 space-y-6 bg-white p-6 sm:p-8">
      <fieldset className="flex flex-wrap gap-2">
        <legend className="mb-2 text-sm">Type de carte</legend>
        <button type="button" onClick={() => setPapier(false)} aria-pressed={!papier} className={`border px-4 py-2 text-sm ${!papier ? "border-nuit bg-nuit text-white" : "border-trait"}`}>
          Nouvelle vente
        </button>
        <button type="button" onClick={() => setPapier(true)} aria-pressed={papier} className={`border px-4 py-2 text-sm ${papier ? "border-nuit bg-nuit text-white" : "border-trait"}`}>
          Ancien bon papier
        </button>
      </fieldset>

      {papier && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="referencePapier" className="mb-1.5 block text-sm">
              Numéro du bon papier
            </label>
            <input id="referencePapier" name="referencePapier" required className="champ" />
            {err("referencePapier")}
          </div>
          <div>
            <label htmlFor="expireLe" className="mb-1.5 block text-sm">
              Valable jusqu’au <span className="text-anthracite/60">(date inscrite)</span>
            </label>
            <input id="expireLe" name="expireLe" type="date" required className="champ" />
            {err("expireLe")}
          </div>
        </div>
      )}

      <div>
        <label htmlFor="montant" className="mb-1.5 block text-sm">
          Montant en euros
        </label>
        {!papier && raccourcis.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-2">
            {raccourcis.map((r) => (
              <button
                key={r.libelle}
                type="button"
                onClick={() => setMontant(String(r.euros).replace(".", ","))}
                className="border border-trait px-3 py-1.5 text-sm hover:border-cuivre"
              >
                {r.libelle} · {r.euros.toFixed(2).replace(".", ",")} €
              </button>
            ))}
          </div>
        )}
        <input
          id="montant"
          name="montant"
          inputMode="decimal"
          required
          value={montant}
          onChange={(e) => setMontant(e.target.value)}
          aria-describedby={etat.champs?.montant ? "erreur-montant" : undefined}
          className="champ max-w-48 text-xl"
        />
        {err("montant")}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="beneficiaireNom" className="mb-1.5 block text-sm">
            Pour <span className="text-anthracite/60">(facultatif)</span>
          </label>
          <input id="beneficiaireNom" name="beneficiaireNom" maxLength={80} className="champ" />
        </div>
        <div>
          <label htmlFor="acheteurNom" className="mb-1.5 block text-sm">
            De la part de <span className="text-anthracite/60">(facultatif)</span>
          </label>
          <input id="acheteurNom" name="acheteurNom" maxLength={80} className="champ" />
        </div>
      </div>

      {!papier && (
        <div>
          <label htmlFor="message" className="mb-1.5 block text-sm">
            Message sur la carte <span className="text-anthracite/60">(facultatif, 200 caractères)</span>
          </label>
          <textarea id="message" name="message" maxLength={200} rows={2} className="champ" />
        </div>
      )}

      <div>
        <label htmlFor="acheteurEmail" className="mb-1.5 block text-sm">
          E-mail du client {papier && <span className="text-anthracite/60">(facultatif)</span>}
        </label>
        <input id="acheteurEmail" name="acheteurEmail" type="email" className="champ" required={!papier && envoyer} />
        {err("acheteurEmail")}
        {!papier && (
          <label className="mt-2 flex items-center gap-2 text-sm">
            <input type="checkbox" name="envoyer" checked={envoyer} onChange={(e) => setEnvoyer(e.target.checked)} className="accent-cuivre" />
            Envoyer la carte à cette adresse (sinon, imprimez-la depuis la fiche)
          </label>
        )}
      </div>

      {etat.erreur && (
        <p role="alert" className="border-l-2 border-alerte px-3 py-2 text-alerte">
          {etat.erreur}
        </p>
      )}

      <button className="btn w-full sm:w-auto" disabled={enCours}>
        {enCours ? "Création…" : papier ? "Enregistrer le bon papier" : "Créer la carte"}
      </button>
    </form>
  );
}
