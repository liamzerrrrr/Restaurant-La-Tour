"use client";

import { useActionState } from "react";
import { inviterMembre, modifierMembre, type EtatAction } from "../actions";

type Membre = { user_id: string; nom: string; role: "gerant" | "salle"; actif: boolean };

export function FormInviter() {
  const [etat, action, enCours] = useActionState<EtatAction, FormData>(inviterMembre, {});
  return (
    <form action={action} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1.4fr_auto_auto] sm:items-end">
      <div>
        <label htmlFor="nom" className="mb-1.5 block text-sm">
          Prénom
        </label>
        <input id="nom" name="nom" required maxLength={60} className="champ" />
      </div>
      <div>
        <label htmlFor="email-invite" className="mb-1.5 block text-sm">
          E-mail
        </label>
        <input id="email-invite" name="email" type="email" required className="champ" />
      </div>
      <div>
        <label htmlFor="role" className="mb-1.5 block text-sm">
          Rôle
        </label>
        <select id="role" name="role" defaultValue="salle" className="champ">
          <option value="salle">Salle</option>
          <option value="gerant">Gérant</option>
        </select>
      </div>
      <button className="btn" disabled={enCours}>
        {enCours ? "Envoi…" : "Inviter"}
      </button>
      {(etat.erreur || etat.info) && (
        <p role={etat.erreur ? "alert" : "status"} className={`text-sm sm:col-span-4 ${etat.erreur ? "text-alerte" : "text-ok"}`}>
          {etat.erreur ?? etat.info}
        </p>
      )}
    </form>
  );
}

export function LigneMembre({ membre, estMoi }: { membre: Membre; estMoi: boolean }) {
  const [etat, action, enCours] = useActionState<EtatAction, FormData>(modifierMembre, {});
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-trait px-6 py-4 last:border-0">
      <span className={`min-w-32 flex-1 ${membre.actif ? "" : "text-anthracite/50 line-through"}`}>
        {membre.nom}
        {estMoi && <span className="text-anthracite/60"> (vous)</span>}
      </span>
      <form action={action} className="flex flex-wrap items-center gap-2">
        <input type="hidden" name="userId" value={membre.user_id} />
        <input type="hidden" name="actif" value={membre.actif ? "oui" : "non"} />
        <label className="sr-only" htmlFor={`role-${membre.user_id}`}>
          Rôle de {membre.nom}
        </label>
        <select
          id={`role-${membre.user_id}`}
          name="role"
          defaultValue={membre.role}
          disabled={!membre.actif || enCours}
          onChange={(e) => e.currentTarget.form?.requestSubmit()}
          className="champ !min-h-10 !w-auto !py-1 text-sm"
        >
          <option value="salle">Salle</option>
          <option value="gerant">Gérant</option>
        </select>
      </form>
      <form action={action}>
        <input type="hidden" name="userId" value={membre.user_id} />
        <input type="hidden" name="role" value={membre.role} />
        <input type="hidden" name="actif" value={membre.actif ? "non" : "oui"} />
        <button className="text-sm text-cuivre-fonce underline underline-offset-2 disabled:opacity-50" disabled={enCours}>
          {membre.actif ? "Retirer l’accès" : "Rendre l’accès"}
        </button>
      </form>
      {etat.erreur && (
        <p role="alert" className="w-full text-sm text-alerte">
          {etat.erreur}
        </p>
      )}
    </li>
  );
}
