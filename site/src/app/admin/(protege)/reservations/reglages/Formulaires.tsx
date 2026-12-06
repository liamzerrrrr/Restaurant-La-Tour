"use client";

import { useActionState, useTransition } from "react";
import { ajouterFermeture, enregistrerReglagesResa, supprimerFermeture, type EtatResa } from "../actions";

type Reglages = {
  ouvert_en_ligne: boolean;
  capacite_service: number;
  capacite_quart: number;
  max_couverts_en_ligne: number;
  delai_min_minutes: number;
  horizon_jours: number;
  lien_avis_google: string | null;
};
type Horaire = { jour_semaine: number; service: "midi" | "soir"; ouvert: boolean; premiere_arrivee: string; derniere_arrivee: string };

const JOURS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];

function Retour({ etat }: { etat: EtatResa }) {
  if (!etat.erreur && !etat.info) return null;
  return (
    <p role={etat.erreur ? "alert" : "status"} className={`text-sm ${etat.erreur ? "text-alerte" : "text-ok"}`}>
      {etat.erreur ?? etat.info}
    </p>
  );
}

function Nombre({ nom, libelle, aide, defaut, min, max }: { nom: string; libelle: string; aide: string; defaut: number; min: number; max: number }) {
  return (
    <div>
      <label htmlFor={nom} className="mb-1 block text-sm">
        {libelle}
      </label>
      <input id={nom} name={nom} type="number" min={min} max={max} required defaultValue={defaut} className="champ" />
      <p className="mt-1 text-xs text-anthracite/60">{aide}</p>
    </div>
  );
}

export function FormReglagesResa({ reglages: r, horaires }: { reglages: Reglages; horaires: Horaire[] }) {
  const [etat, action, enCours] = useActionState<EtatResa, FormData>(enregistrerReglagesResa, {});
  const h = (jour: number, service: "midi" | "soir") => horaires.find((x) => x.jour_semaine === jour && x.service === service);

  return (
    <form action={action} className="mt-6 space-y-8">
      <section className="bg-white p-6 sm:p-8">
        <label className="flex items-start gap-3">
          <input type="checkbox" name="ouvert_en_ligne" defaultChecked={r.ouvert_en_ligne} className="mt-1 size-5 accent-cuivre" />
          <span>
            Réservation en ligne ouverte
            <span className="block text-sm text-anthracite/70">Décochez pour la suspendre : la page invite alors à appeler.</span>
          </span>
        </label>

        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          <Nombre nom="capacite_service" libelle="Couverts par service" aide="Au-delà, le service est complet en ligne." defaut={r.capacite_service} min={1} max={300} />
          <Nombre nom="capacite_quart" libelle="Arrivées par quart d’heure" aide="En couverts : lisse les arrivées pour la cuisine." defaut={r.capacite_quart} min={1} max={300} />
          <Nombre nom="max_couverts_en_ligne" libelle="Table maximum en ligne" aide="Au-delà, le client doit appeler." defaut={r.max_couverts_en_ligne} min={1} max={30} />
          <Nombre nom="delai_min_minutes" libelle="Délai minimum (minutes)" aide="Ex. 120 : pas de réservation moins de 2 h avant." defaut={r.delai_min_minutes} min={0} max={2880} />
          <Nombre nom="horizon_jours" libelle="Réservable jusqu’à (jours)" aide="Jusqu’où le calendrier est ouvert." defaut={r.horizon_jours} min={7} max={365} />
        </div>

        <div className="mt-6">
          <label htmlFor="lien_avis_google" className="mb-1 block text-sm">
            Lien pour laisser un avis Google
          </label>
          <input id="lien_avis_google" name="lien_avis_google" type="url" defaultValue={r.lien_avis_google ?? ""} placeholder="https://g.page/r/…/review" className="champ" />
          <p className="mt-1 text-xs text-anthracite/60">
            Dans votre fiche Google : « Demander des avis », puis copiez le lien. Tant qu’il est vide, l’e-mail du lendemain n’est pas envoyé.
          </p>
        </div>
      </section>

      <section className="bg-white p-6 sm:p-8">
        <h2 className="text-xl">Créneaux d’arrivée</h2>
        <p className="mt-1 text-sm text-anthracite/70">Première et dernière heure d’arrivée proposées en ligne, tous les quarts d’heure.</p>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="text-left text-xs uppercase tracking-wider text-anthracite/60">
              <tr>
                <th className="py-2 font-normal">Jour</th>
                <th className="py-2 font-normal">Midi</th>
                <th className="py-2 font-normal">Soir</th>
              </tr>
            </thead>
            <tbody>
              {JOURS.map((nom, i) => (
                <tr key={nom} className="border-t border-trait">
                  <th scope="row" className="py-3 pr-4 text-left font-normal">
                    {nom}
                  </th>
                  {(["midi", "soir"] as const).map((s) => {
                    const x = h(i + 1, s);
                    return (
                      <td key={s} className="py-3 pr-4">
                        <div className="flex items-center gap-2">
                          <input type="checkbox" name={`${i + 1}-${s}-ouvert`} defaultChecked={x?.ouvert} aria-label={`${nom} ${s} ouvert`} className="size-4 accent-cuivre" />
                          <input type="time" step={900} name={`${i + 1}-${s}-debut`} defaultValue={x?.premiere_arrivee.slice(0, 5)} aria-label={`${nom} ${s} première arrivée`} className="champ !min-h-9 !w-auto !px-2 !py-1" />
                          <span className="text-anthracite/50">→</span>
                          <input type="time" step={900} name={`${i + 1}-${s}-fin`} defaultValue={x?.derniere_arrivee.slice(0, 5)} aria-label={`${nom} ${s} dernière arrivée`} className="champ !min-h-9 !w-auto !px-2 !py-1" />
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-4">
        <button className="btn" disabled={enCours}>
          {enCours ? "Enregistrement…" : "Enregistrer"}
        </button>
        <Retour etat={etat} />
      </div>
    </form>
  );
}

export function FormFermeture({ min }: { min: string }) {
  const [etat, action, enCours] = useActionState<EtatResa, FormData>(ajouterFermeture, {});
  return (
    <form action={action} className="mt-5 grid gap-3 sm:grid-cols-[1fr_1fr_1fr_1.5fr_auto] sm:items-end">
      <div>
        <label htmlFor="f-du" className="mb-1 block text-sm">
          Du
        </label>
        <input id="f-du" name="du" type="date" min={min} required className="champ" />
      </div>
      <div>
        <label htmlFor="f-au" className="mb-1 block text-sm">
          Au <span className="text-anthracite/60">(inclus)</span>
        </label>
        <input id="f-au" name="au" type="date" min={min} className="champ" />
      </div>
      <div>
        <label htmlFor="f-service" className="mb-1 block text-sm">
          Service
        </label>
        <select id="f-service" name="service" className="champ">
          <option value="">Journée</option>
          <option value="midi">Midi</option>
          <option value="soir">Soir</option>
        </select>
      </div>
      <div>
        <label htmlFor="f-motif" className="mb-1 block text-sm">
          Motif
        </label>
        <input id="f-motif" name="motif" maxLength={120} placeholder="Congés annuels" className="champ" />
      </div>
      <button className="btn" disabled={enCours}>
        Ajouter
      </button>
      <div className="sm:col-span-5">
        <Retour etat={etat} />
      </div>
    </form>
  );
}

export function SupprimerFermeture({ id }: { id: string }) {
  const [enCours, demarrer] = useTransition();
  return (
    <button type="button" disabled={enCours} onClick={() => demarrer(() => supprimerFermeture(id))} className="text-cuivre-fonce underline underline-offset-2">
      Retirer
    </button>
  );
}
