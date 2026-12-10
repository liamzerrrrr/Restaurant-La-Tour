"use client";

import { useActionState } from "react";
import { changerMotDePasse, type EtatMotDePasse } from "./actions";

export function FormulaireMotDePasse() {
  const [etat, action, enCours] = useActionState<EtatMotDePasse, FormData>(changerMotDePasse, {});
  return (
    <form action={action} className="mt-6 space-y-5">
      <div>
        <label htmlFor="mdp" className="mb-1.5 block text-sm">
          Nouveau mot de passe <span className="text-anthracite/60">(10 caractères au moins)</span>
        </label>
        <input id="mdp" name="mdp" type="password" autoComplete="new-password" minLength={10} required className="champ" />
      </div>
      <div>
        <label htmlFor="mdp2" className="mb-1.5 block text-sm">
          Confirmez-le
        </label>
        <input id="mdp2" name="mdp2" type="password" autoComplete="new-password" minLength={10} required className="champ" />
      </div>
      {etat.erreur && (
        <p role="alert" className="text-sm text-alerte">
          {etat.erreur}
        </p>
      )}
      <button type="submit" className="btn w-full" disabled={enCours}>
        Enregistrer
      </button>
    </form>
  );
}
