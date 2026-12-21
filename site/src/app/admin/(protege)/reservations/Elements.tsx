"use client";

import { useActionState, useState, useTransition } from "react";
import { ajouterResa, changerStatut, placerResa, type EtatResa } from "./actions";
import type { Reservation } from "@/lib/resa";
import { nomsTables, type Salle, type TablePlan } from "@/lib/plan";

/** Plan du service : tables de la réservation, et celles prises par d'autres (table → nom du client). */
export type ContextePlan = { ids: string[]; salles: Salle[]; tables: TablePlan[]; prises: Record<string, string> };

const STYLE: Record<Reservation["statut"], string> = {
  confirmee: "",
  venue: "bg-ok/5",
  absente: "bg-alerte/5",
  annulee: "opacity-50",
};

export function LigneResa({ r, plan }: { r: Reservation; plan?: ContextePlan }) {
  const [enCours, demarrer] = useTransition();
  const [erreur, setErreur] = useState<string | null>(null);
  const [placement, setPlacement] = useState(false);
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
          {plan && r.statut !== "annulee" && (
            <p className="mt-1 text-sm">
              {plan.ids.length ? (
                <button onClick={() => setPlacement((v) => !v)} className="border border-nuit/20 bg-creme-fonce px-2 py-0.5 hover:border-cuivre" aria-expanded={placement}>
                  Table {nomsTables(plan.ids, plan.tables)}
                  <span className="text-anthracite/60"> · {plan.salles.find((s) => s.id === plan.tables.find((t) => t.id === plan.ids[0])?.salle_id)?.nom}</span>
                </button>
              ) : (
                <button onClick={() => setPlacement((v) => !v)} className="border border-alerte/50 bg-alerte/5 px-2 py-0.5 text-alerte" aria-expanded={placement}>
                  À placer
                </button>
              )}
              {r.salle_demandee && (
                <span className="ml-2 text-xs text-anthracite/60">souhaite : {plan.salles.find((s) => s.id === r.salle_demandee)?.nom ?? r.salle_demandee}</span>
              )}
            </p>
          )}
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
      {plan && placement && r.statut !== "annulee" && <ChoixTables r={r} plan={plan} onFini={() => setPlacement(false)} />}
    </li>
  );
}

/** Changer la table d'une réservation : on touche les tables libres à réunir. */
function ChoixTables({ r, plan, onFini }: { r: Reservation; plan: ContextePlan; onFini: () => void }) {
  const [choix, setChoix] = useState<Set<string>>(new Set(plan.ids));
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();
  const places = plan.tables.filter((t) => choix.has(t.id)).reduce((n, t) => n + t.places, 0);
  const envoyer = (tables: string[] | null) =>
    demarrer(async () => {
      const res = await placerResa(r.id, tables);
      if (res.erreur) setErreur(res.erreur);
      else onFini();
    });
  const basculer = (id: string) =>
    setChoix((c) => {
      const n = new Set(c);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  return (
    <div className="mt-3 border border-trait bg-creme/60 p-3">
      {plan.salles.map((s) => {
        const tables = plan.tables.filter((t) => t.salle_id === s.id && t.active);
        if (!tables.length) return null;
        return (
          <div key={s.id} className="mb-3">
            <p className="text-xs uppercase tracking-wider text-anthracite/60">{s.nom}</p>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {tables.map((t) => {
                const prise = plan.prises[t.id];
                const actif = choix.has(t.id);
                return (
                  <button
                    key={t.id}
                    type="button"
                    disabled={!!prise || enCours}
                    onClick={() => basculer(t.id)}
                    aria-pressed={actif}
                    title={prise ? `Prise : ${prise}` : `${t.places} places`}
                    className={`min-h-10 min-w-14 border px-2 text-sm ${
                      actif ? "border-cuivre bg-cuivre text-white" : prise ? "border-trait/60 bg-trait/20 text-anthracite/35" : "border-trait bg-white hover:border-cuivre"
                    }`}
                  >
                    {t.nom}
                    <span className="block text-[0.7rem] leading-tight opacity-75">{prise ? prise.split(" ")[0] : `${t.places} pl.`}</span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
      <div className="flex flex-wrap items-center gap-2 border-t border-trait pt-3 text-sm">
        <span className={places < r.couverts ? "text-alerte" : "text-anthracite/70"}>
          {places} place{places > 1 ? "s" : ""} pour {r.couverts} pers.
        </span>
        <button disabled={enCours || !choix.size} onClick={() => envoyer([...choix])} className="btn ml-auto !min-h-10 !px-4">
          Enregistrer
        </button>
        <button disabled={enCours} onClick={() => envoyer(null)} className="min-h-10 border border-trait bg-white px-3 hover:border-cuivre">
          Automatique
        </button>
        <button disabled={enCours || !plan.ids.length} onClick={() => envoyer([])} className="min-h-10 border border-trait bg-white px-3 hover:border-alerte hover:text-alerte">
          Retirer
        </button>
      </div>
      {erreur && <p className="mt-2 text-sm text-alerte">{erreur}</p>}
    </div>
  );
}

export function FormAjoutResa({ jour, salles = [] }: { jour: string; salles?: Salle[] }) {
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
      {salles.length > 1 && (
        <div className="col-span-2 sm:col-span-1">
          <label htmlFor="a-salle" className="mb-1 block text-sm">
            Espace
          </label>
          <select id="a-salle" name="salle" defaultValue={etat.valeurs?.salle ?? ""} className="champ">
            <option value="">Peu importe</option>
            {salles.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nom}
              </option>
            ))}
          </select>
        </div>
      )}
      <div className={`col-span-2 ${salles.length > 1 ? "sm:col-span-2" : "sm:col-span-3"}`}>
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
