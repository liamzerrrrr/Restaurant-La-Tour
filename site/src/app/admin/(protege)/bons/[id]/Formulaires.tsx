"use client";

import { useActionState, useState } from "react";
import { annulerBon, prolongerBon, renvoyerBon, type EtatAction } from "../../actions";

function Retour({ etat }: { etat: EtatAction }) {
  if (etat.erreur)
    return (
      <p role="alert" className="text-sm text-alerte">
        {etat.erreur}
      </p>
    );
  if (etat.info)
    return (
      <p role="status" className="text-sm text-ok">
        {etat.info}
      </p>
    );
  return null;
}

export function FormRenvoi({ id, emailParDefaut }: { id: string; emailParDefaut: string }) {
  const [etat, action, enCours] = useActionState<EtatAction, FormData>(renvoyerBon, {});
  return (
    <form action={action} className="mt-4 space-y-3">
      <input type="hidden" name="id" value={id} />
      <label htmlFor="email-renvoi" className="block text-sm">
        Adresse e-mail
      </label>
      <input id="email-renvoi" name="email" type="email" required defaultValue={emailParDefaut} className="champ" />
      <Retour etat={etat} />
      <button className="btn w-full" disabled={enCours}>
        {enCours ? "Envoi…" : "Renvoyer"}
      </button>
    </form>
  );
}

export function FormProlonger({ id, min, defaut }: { id: string; min: string; defaut: string }) {
  const [etat, action, enCours] = useActionState<EtatAction, FormData>(prolongerBon, {});
  return (
    <form action={action} className="mt-4 space-y-3">
      <input type="hidden" name="id" value={id} />
      <label htmlFor="date-prolonger" className="block text-sm">
        Nouvelle date limite
      </label>
      <input id="date-prolonger" name="date" type="date" required min={min} defaultValue={defaut} className="champ" />
      <Retour etat={etat} />
      <button className="btn btn-contour w-full" disabled={enCours}>
        Enregistrer la date
      </button>
    </form>
  );
}

export function FormAnnuler({ id }: { id: string }) {
  const [etat, action, enCours] = useActionState<EtatAction, FormData>(annulerBon, {});
  const [confirme, setConfirme] = useState(false);
  return (
    <form action={action} className="mt-4 space-y-3">
      <input type="hidden" name="id" value={id} />
      <label htmlFor="motif" className="block text-sm">
        Motif
      </label>
      <input id="motif" name="motif" required maxLength={200} placeholder="Ex. : rétractation du client" className="champ" />
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" checked={confirme} onChange={(e) => setConfirme(e.target.checked)} className="mt-1 accent-alerte" />
        Je confirme : ce bon ne pourra plus être utilisé.
      </label>
      <Retour etat={etat} />
      <button className="btn w-full bg-alerte hover:!bg-[#7f2821]" disabled={enCours || !confirme}>
        Annuler le bon
      </button>
    </form>
  );
}
