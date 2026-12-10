"use client";

import { useActionState, useState } from "react";
import { envoyerDemande, type EtatContact } from "./actions";

const PRESTATIONS = ["Repas de famille", "Repas de baptême", "Repas de communion", "Buffet ou banquet", "Repas traiteur", "Autre"];

export function FormulaireContact() {
  const [type, setType] = useState<"devis" | "message">("devis");
  const [etat, action, enCours] = useActionState<EtatContact, FormData>(envoyerDemande, {});
  const err = (c: string) => etat.champs?.[c] && <p className="mt-1 text-sm text-alerte">{etat.champs[c]}</p>;

  if (etat.ok) {
    return (
      <div role="status" className="flex flex-col justify-center bg-creme-fonce p-10">
        <p className="surtitre text-cuivre-fonce">Merci</p>
        <p className="titre mt-4 text-4xl text-nuit">Votre demande est partie.</p>
        <p className="mt-4 text-lg">Nous vous répondons par e-mail, généralement sous 48 heures.</p>
      </div>
    );
  }

  return (
    <form action={action} className="bg-creme-fonce p-6 sm:p-10" key={JSON.stringify(etat.valeurs ?? {})}>
      <div role="radiogroup" aria-label="Objet" className="flex gap-2">
        {(["devis", "message"] as const).map((t) => (
          <button
            key={t}
            type="button"
            role="radio"
            aria-checked={type === t}
            onClick={() => setType(t)}
            className={`border px-4 py-2 text-sm ${type === t ? "border-nuit bg-nuit text-creme" : "border-trait bg-papier"}`}
          >
            {t === "devis" ? "Demande de devis" : "Simple message"}
          </button>
        ))}
      </div>
      <input type="hidden" name="type" value={type} />
      <div className="absolute -left-[9999px]" aria-hidden>
        <label>
          Ne pas remplir <input name="site" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="c-nom" className="mb-1.5 block text-sm">
            Nom complet
          </label>
          <input id="c-nom" name="nom" defaultValue={etat.valeurs?.nom} required autoComplete="name" className="champ" />
          {err("nom")}
        </div>
        <div>
          <label htmlFor="c-email" className="mb-1.5 block text-sm">
            E-mail
          </label>
          <input id="c-email" name="email" defaultValue={etat.valeurs?.email} type="email" required autoComplete="email" className="champ" />
          {err("email")}
        </div>
        <div>
          <label htmlFor="c-tel" className="mb-1.5 block text-sm">
            Téléphone <span className="text-anthracite/60">(facultatif)</span>
          </label>
          <input id="c-tel" name="telephone" defaultValue={etat.valeurs?.telephone} type="tel" autoComplete="tel" className="champ" />
        </div>
        {type === "devis" && (
          <>
            <div className="sm:col-span-2">
              <label htmlFor="c-prestation" className="mb-1.5 block text-sm">
                Type de prestation
              </label>
              <select id="c-prestation" name="prestation" className="champ" defaultValue={etat.valeurs?.prestation}>
                {PRESTATIONS.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="c-personnes" className="mb-1.5 block text-sm">
                Nombre de personnes
              </label>
              <input id="c-personnes" name="personnes" defaultValue={etat.valeurs?.personnes} inputMode="numeric" className="champ" />
            </div>
            <div>
              <label htmlFor="c-date" className="mb-1.5 block text-sm">
                Date prévue
              </label>
              <input id="c-date" name="date" defaultValue={etat.valeurs?.date} type="date" className="champ" />
            </div>
          </>
        )}
        <div className="sm:col-span-2">
          <label htmlFor="c-message" className="mb-1.5 block text-sm">
            Message
          </label>
          <textarea id="c-message" name="message" defaultValue={etat.valeurs?.message} required rows={5} maxLength={2000} className="champ" />
          {err("message")}
        </div>
      </div>
      <p className="mt-5 text-xs text-anthracite/70">
        Vos informations servent uniquement à vous répondre. Voir notre{" "}
        <a href="/confidentialite" className="underline">
          politique de confidentialité
        </a>
        .
      </p>
      {etat.erreur && (
        <p role="alert" className="mt-4 text-alerte">
          {etat.erreur}
        </p>
      )}
      <button className="btn mt-6" disabled={enCours}>
        {enCours ? "Envoi…" : "Envoyer"}
      </button>
    </form>
  );
}
