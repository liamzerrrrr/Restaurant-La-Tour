"use client";

import { useActionState, useState, useTransition } from "react";
import { ajouterResa, changerStatut, type EtatResa } from "./actions";
import type { Reservation } from "@/lib/resa";

const STYLE: Record<Reservation["statut"], string> = {
  confirmee: "",
  venue: "bg-ok/5",
  absente: "bg-alerte/5",
  annulee: "opacity-50",
};

export function LigneResa({ r }: { r: Reservation }) {
  const [enCours, demarrer] = useTransition();
  const [erreur, setErreur] = useState<string | null>(null);
  const changer = (statut: Reservation["statut"]) =>
    demarrer(async () => {
      const res = await changerStatut(r.id, statut);
      setErreur(res.erreur ?? null);
    });

  return (
    <li className={`px-5 py-4 ${STYLE[r.statut]}`}>
      <div className="flex flex-wrap items-start gap-x-4 gap-y-2">
        <p className="w-14 shrink-0 text-lg tabular-nums">{r.heure.slice(0, 5)}</p>
        <div className="min-w-0 flex-1 break-words">
          <p className={`text-lg ${r.statut === "annulee" ? "line-through" : ""}`}>
            {r.nom} <span className="text-anthracite/60">· {r.couverts} pers.</span>
          </p>
          <p className="text-sm">
            <a href={`tel:${r.telephone.replace(/\s/g, "")}`} className="text-cuivre-fonce">
              {r.telephone}
            </a>
            {r.source !== "en_ligne" && <span className="ml-2 text-xs text-anthracite/50">{r.source === "telephone" ? "par téléphone" : "sur place"}</span>}
          </p>
          {r.message && <p className="mt-1 text-sm italic text-anthracite/80">« {r.message} »</p>}
          {r.statut === "annulee" && <p className="mt-1 text-xs text-alerte">Annulée par {r.annulee_par === "client" ? "le client" : "le restaurant"}</p>}
        </div>
        <div className="flex w-full flex-wrap gap-2 text-sm sm:w-auto">
          {r.statut === "confirmee" && (
            <>
              <button disabled={enCours} onClick={() => changer("venue")} className="border border-ok/40 min-h-10 px-3.5 py-2 text-ok hover:bg-ok hover:text-white">
                Arrivée
              </button>
              <button disabled={enCours} onClick={() => changer("absente")} className="border border-trait min-h-10 px-3.5 py-2 hover:border-alerte hover:text-alerte">
                Absent
              </button>
              <button disabled={enCours} onClick={() => changer("annulee")} className="border border-trait min-h-10 px-3.5 py-2 hover:border-alerte hover:text-alerte">
                Annuler
              </button>
            </>
          )}
          {r.statut !== "confirmee" && (
            <>
              <span className="px-2 py-1.5 text-anthracite/70">{r.statut === "venue" ? "Venue" : r.statut === "absente" ? "Absente" : "Annulée"}</span>
              <button disabled={enCours} onClick={() => changer("confirmee")} className="border border-trait min-h-10 px-3.5 py-2 hover:border-anthracite/40">
                Rétablir
              </button>
            </>
          )}
        </div>
      </div>
      {erreur && <p className="mt-2 text-sm text-alerte">{erreur}</p>}
    </li>
  );
}

export function FormAjoutResa({ jour }: { jour: string }) {
  const [etat, action, enCours] = useActionState<EtatResa, FormData>(ajouterResa, {});
  return (
    <form action={action} className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-6" key={JSON.stringify(etat)}>
      <input type="hidden" name="jour" value={jour} />
      <div>
        <label htmlFor="a-heure" className="mb-1 block text-sm">
          Heure
        </label>
        <input id="a-heure" name="heure" type="time" step={900} required defaultValue={etat.valeurs?.heure} className="champ" />
      </div>
      <div>
        <label htmlFor="a-couverts" className="mb-1 block text-sm">
          Pers.
        </label>
        <input id="a-couverts" name="couverts" type="number" min={1} max={60} required defaultValue={etat.valeurs?.couverts ?? "2"} className="champ" />
      </div>
      <div className="col-span-2">
        <label htmlFor="a-nom" className="mb-1 block text-sm">
          Nom
        </label>
        <input id="a-nom" name="nom" required defaultValue={etat.valeurs?.nom} className="champ" />
      </div>
      <div className="col-span-2">
        <label htmlFor="a-tel" className="mb-1 block text-sm">
          Téléphone
        </label>
        <input id="a-tel" name="telephone" type="tel" required defaultValue={etat.valeurs?.telephone} className="champ" />
      </div>
      <div className="col-span-2">
        <label htmlFor="a-email" className="mb-1 block text-sm">
          E-mail <span className="text-anthracite/60">(facultatif)</span>
        </label>
        <input id="a-email" name="email" type="email" defaultValue={etat.valeurs?.email} className="champ" />
      </div>
      <div className="col-span-2 sm:col-span-3">
        <label htmlFor="a-message" className="mb-1 block text-sm">
          Note
        </label>
        <input id="a-message" name="message" maxLength={400} defaultValue={etat.valeurs?.message} placeholder="Anniversaire, chaise haute…" className="champ" />
      </div>
      <div className="col-span-2 flex items-end sm:col-span-1">
        <button className="btn w-full" disabled={enCours}>
          Ajouter
        </button>
      </div>
      {etat.complet !== undefined && (
        <div className="border border-cuivre bg-cuivre-pale/40 p-3 text-sm col-span-2 sm:col-span-6">
          {etat.erreur}{" "}
          <button name="forcer" value="1" className="ml-2 underline underline-offset-2">
            Ajouter quand même
          </button>
        </div>
      )}
      {etat.erreur && etat.complet === undefined && <p className="text-sm text-alerte col-span-2 sm:col-span-6">{etat.erreur}</p>}
      {etat.info && <p className="text-sm text-ok col-span-2 sm:col-span-6">{etat.info}</p>}
    </form>
  );
}
