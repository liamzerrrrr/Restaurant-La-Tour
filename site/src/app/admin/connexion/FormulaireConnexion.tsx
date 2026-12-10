"use client";

import { useActionState } from "react";
import { seConnecter, motDePasseOublie, type EtatConnexion } from "./actions";

export function FormulaireConnexion({ suite }: { suite: string }) {
  const [etat, connecter, enCours] = useActionState<EtatConnexion, FormData>(seConnecter, {});
  const [etatOubli, oublier, enCoursOubli] = useActionState<EtatConnexion, FormData>(motDePasseOublie, {});
  const message = etat.erreur ?? etatOubli.erreur;

  return (
    <form action={connecter} className="space-y-5" key={(etat.email ?? "") + (etatOubli.email ?? "")}>
      <input type="hidden" name="suite" value={suite} />
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm">
          E-mail
        </label>
        <input id="email" name="email" type="email" autoComplete="username" required className="champ" defaultValue={etat.email ?? etatOubli.email} />
      </div>
      <div>
        <label htmlFor="motDePasse" className="mb-1.5 block text-sm">
          Mot de passe
        </label>
        <input id="motDePasse" name="motDePasse" type="password" autoComplete="current-password" className="champ" />
      </div>

      {message && (
        <p role="alert" className="text-sm text-alerte">
          {message}
        </p>
      )}
      {etatOubli.info && (
        <p role="status" className="text-sm text-ok">
          {etatOubli.info}
        </p>
      )}

      <button type="submit" className="btn w-full" disabled={enCours}>
        {enCours ? "Connexion…" : "Se connecter"}
      </button>
      <button
        type="submit"
        formAction={oublier}
        formNoValidate
        disabled={enCoursOubli}
        className="w-full text-center text-sm text-cuivre-fonce underline underline-offset-2"
      >
        Mot de passe oublié
      </button>
    </form>
  );
}
