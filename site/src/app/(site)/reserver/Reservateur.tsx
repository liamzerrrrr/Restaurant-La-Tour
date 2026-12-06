"use client";

import { useActionState, useEffect, useMemo, useState, useTransition } from "react";
import { chargerCreneaux, chargerMois, envoyerReservation, type Creneau, type EtatReservation, type Jour } from "./actions";

type Modification = { jeton: string; couverts: number; nom: string };

const JOURS_COURTS = ["L", "M", "M", "J", "V", "S", "D"];
const nomMois = (mois: string) =>
  new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${mois}-15T12:00:00Z`));
const dateLongue = (jour: string) =>
  new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${jour}T12:00:00Z`));
const decalerMois = (mois: string, n: number) => {
  const [a, m] = mois.split("-").map(Number);
  const d = new Date(Date.UTC(a, m - 1 + n, 1));
  return d.toISOString().slice(0, 7);
};
const heureLisible = (h: string) => h.replace(":", " h ");

export function Reservateur({
  maxCouverts,
  aujourdhui,
  horizonJours,
  modification,
}: {
  maxCouverts: number;
  aujourdhui: string;
  horizonJours: number;
  modification?: Modification;
}) {
  const [couverts, setCouverts] = useState<number | null>(modification?.couverts ?? null);
  const [mois, setMois] = useState(aujourdhui.slice(0, 7));
  const [jours, setJours] = useState<Jour[]>([]);
  const [jour, setJour] = useState<string | null>(null);
  const [creneaux, setCreneaux] = useState<Creneau[] | null>(null);
  const [heure, setHeure] = useState<string | null>(null);
  const [chargeMois, demarrerMois] = useTransition();
  const [chargeCreneaux, demarrerCreneaux] = useTransition();
  const [etat, envoyer, enCours] = useActionState<EtatReservation, FormData>(envoyerReservation, {});
  // Champs contrôlés : React vide les formulaires après chaque envoi, même refusé.
  const [coord, setCoord] = useState({ nom: "", telephone: "", email: "", message: "" });
  const lier = (k: keyof typeof coord) => ({ value: coord[k], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setCoord({ ...coord, [k]: e.target.value }) });

  const moisMax = useMemo(() => {
    const d = new Date(`${aujourdhui}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + horizonJours);
    return d.toISOString().slice(0, 7);
  }, [aujourdhui, horizonJours]);

  // Disponibilités du mois affiché, pour ce nombre de couverts.
  useEffect(() => {
    if (!couverts) return;
    demarrerMois(async () => setJours(await chargerMois(mois, couverts)));
  }, [mois, couverts]);

  // Créneaux du jour choisi.
  useEffect(() => {
    if (!couverts || !jour) return;
    setCreneaux(null);
    demarrerCreneaux(async () => setCreneaux(await chargerCreneaux(jour, couverts, modification?.jeton)));
  }, [jour, couverts, modification?.jeton]);

  const choisirCouverts = (n: number) => {
    setCouverts(n);
    setHeure(null);
  };

  // Grille du mois, semaine commençant le lundi.
  const grille = useMemo(() => {
    const [a, m] = mois.split("-").map(Number);
    const premier = new Date(Date.UTC(a, m - 1, 1));
    const decalage = (premier.getUTCDay() + 6) % 7;
    const nb = new Date(Date.UTC(a, m, 0)).getUTCDate();
    const cases: (string | null)[] = Array(decalage).fill(null);
    for (let j = 1; j <= nb; j++) cases.push(`${mois}-${String(j).padStart(2, "0")}`);
    return cases;
  }, [mois]);
  const dispo = useMemo(() => new Map(jours.map((j) => [j.jour, j.disponible])), [jours]);

  const midi = creneaux?.filter((c) => c.service === "midi") ?? [];
  const soir = creneaux?.filter((c) => c.service === "soir") ?? [];

  return (
    <form action={envoyer} className="mt-12 divide-y divide-trait bg-white shadow-[0_30px_60px_-30px_rgb(36_39_43/0.25)]">
      <input type="hidden" name="couverts" value={couverts ?? ""} />
      <input type="hidden" name="jour" value={jour ?? ""} />
      <input type="hidden" name="heure" value={heure ?? ""} />
      {modification && <input type="hidden" name="jeton" value={modification.jeton} />}
      <div className="absolute -left-[9999px]" aria-hidden>
        <label>
          Ne pas remplir <input name="site" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {/* 1. Couverts */}
      <Etape numero={1} titre="Combien serez-vous ?" resume={couverts ? `${couverts} personne${couverts > 1 ? "s" : ""}` : null}>
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: maxCouverts }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => choisirCouverts(n)}
              aria-pressed={couverts === n}
              className={`size-14 border text-lg transition-colors ${couverts === n ? "border-nuit bg-nuit text-white" : "border-trait hover:border-cuivre"}`}
            >
              {n}
            </button>
          ))}
        </div>
        <p className="mt-4 text-sm text-anthracite/70">Plus de {maxCouverts} personnes ? Appelez-nous, nous organisons votre tablée.</p>
      </Etape>

      {/* 2. Date */}
      <Etape numero={2} titre="Quel jour ?" resume={jour ? dateLongue(jour) : null} inactive={!couverts}>
        {couverts && (
          <div className="max-w-md">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setMois(decalerMois(mois, -1))}
                disabled={mois <= aujourdhui.slice(0, 7)}
                aria-label="Mois précédent"
                className="flex size-10 items-center justify-center border border-trait disabled:opacity-30"
              >
                ‹
              </button>
              <p className="titre text-2xl text-nuit first-letter:uppercase" aria-live="polite">
                {nomMois(mois)}
              </p>
              <button
                type="button"
                onClick={() => setMois(decalerMois(mois, 1))}
                disabled={mois >= moisMax}
                aria-label="Mois suivant"
                className="flex size-10 items-center justify-center border border-trait disabled:opacity-30"
              >
                ›
              </button>
            </div>
            <div className={`mt-4 grid grid-cols-7 gap-1 text-center transition-opacity ${chargeMois ? "opacity-40" : ""}`} role="grid" aria-label="Calendrier">
              {JOURS_COURTS.map((j, i) => (
                <span key={i} className="pb-2 text-xs text-anthracite/50" aria-hidden>
                  {j}
                </span>
              ))}
              {grille.map((d, i) =>
                d ? (
                  <button
                    key={d}
                    type="button"
                    disabled={!dispo.get(d)}
                    onClick={() => {
                      setJour(d);
                      setHeure(null);
                    }}
                    aria-pressed={jour === d}
                    aria-label={`${dateLongue(d)}${dispo.get(d) ? "" : ", complet ou fermé"}`}
                    className={`aspect-square text-[0.95rem] transition-colors ${
                      jour === d
                        ? "bg-nuit text-white"
                        : dispo.get(d)
                          ? "hover:bg-cuivre-pale"
                          : "text-anthracite/25 line-through decoration-anthracite/20"
                    } ${d === aujourdhui ? "font-semibold" : ""}`}
                  >
                    {Number(d.slice(8))}
                  </button>
                ) : (
                  <span key={`v${i}`} />
                ),
              )}
            </div>
            <p className="mt-3 text-xs text-anthracite/60">Les jours barrés sont complets ou fermés (mercredi, mardi soir et dimanche soir).</p>
          </div>
        )}
      </Etape>

      {/* 3. Heure */}
      <Etape numero={3} titre="À quelle heure ?" resume={heure ? heureLisible(heure) : null} inactive={!jour}>
        {jour &&
          (chargeCreneaux || !creneaux ? (
            <p className="text-anthracite/60">Recherche des tables libres…</p>
          ) : creneaux.every((c) => !c.disponible) ? (
            <p>Plus de table libre ce jour-là pour {couverts} personnes. Essayez une autre date, ou appelez-nous : il y a parfois des désistements.</p>
          ) : (
            <div className="space-y-6">
              {[
                ["Déjeuner", midi],
                ["Dîner", soir],
              ].map(([libelle, liste]) =>
                (liste as Creneau[]).length ? (
                  <div key={libelle as string}>
                    <p className="surtitre text-anthracite/60">{libelle as string}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {(liste as Creneau[]).map((c) => (
                        <button
                          key={c.heure}
                          type="button"
                          disabled={!c.disponible}
                          onClick={() => setHeure(c.heure)}
                          aria-pressed={heure === c.heure}
                          className={`min-w-24 border px-4 py-3 transition-colors ${
                            heure === c.heure
                              ? "border-nuit bg-nuit text-white"
                              : c.disponible
                                ? "border-trait hover:border-cuivre"
                                : "border-trait/60 text-anthracite/30 line-through"
                          }`}
                        >
                          {heureLisible(c.heure)}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null,
              )}
            </div>
          ))}
      </Etape>

      {/* 4. Coordonnées */}
      <Etape numero={4} titre={modification ? "Confirmer la modification" : "Vos coordonnées"} inactive={!heure}>
        {heure &&
          (modification ? (
            <p>
              Réservation au nom de <strong className="font-normal text-nuit">{modification.nom}</strong>.
            </p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2">
              <Champ id="nom" libelle="Nom" erreur={etat.champs?.nom}>
                <input id="nom" name="nom" required autoComplete="name" className="champ" {...lier("nom")} />
              </Champ>
              <Champ id="telephone" libelle="Téléphone" erreur={etat.champs?.telephone}>
                <input id="telephone" name="telephone" type="tel" required autoComplete="tel" className="champ" {...lier("telephone")} />
              </Champ>
              <Champ id="email" libelle="E-mail (pour la confirmation)" erreur={etat.champs?.email} large>
                <input id="email" name="email" type="email" required autoComplete="email" className="champ" {...lier("email")} />
              </Champ>
              <Champ id="message" libelle="Un mot pour l’équipe (facultatif)" erreur={etat.champs?.message} large>
                <textarea
                  id="message"
                  name="message"
                  rows={3}
                  maxLength={400}
                  placeholder="Anniversaire, allergie, chaise haute, carte cadeau…"
                  className="champ"
                  {...lier("message")}
                />
              </Champ>
            </div>
          ))}
        {heure && (
          <>
            {etat.erreur && (
              <p role="alert" className="mt-6 border-l-2 border-alerte bg-creme px-4 py-3 text-alerte">
                {etat.erreur}
              </p>
            )}
            <div className="mt-8 flex flex-col gap-4 border-t border-trait pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="titre text-2xl text-nuit">
                {jour && dateLongue(jour)}, {heureLisible(heure)} · {couverts} pers.
              </p>
              <button className="btn" disabled={enCours}>
                {enCours ? "Un instant…" : modification ? "Modifier ma réservation" : "Confirmer la réservation"}
              </button>
            </div>
            {!modification && (
              <p className="mt-4 text-xs text-anthracite/60">
                Vous recevrez une confirmation, puis un rappel la veille. Vos coordonnées servent uniquement à gérer votre réservation.
              </p>
            )}
          </>
        )}
      </Etape>
    </form>
  );
}

function Etape({ numero, titre, resume, inactive, children }: { numero: number; titre: string; resume?: string | null; inactive?: boolean; children: React.ReactNode }) {
  return (
    <fieldset className={`p-6 sm:p-10 ${inactive ? "opacity-40" : ""}`} disabled={inactive}>
      <legend className="sr-only">{titre}</legend>
      <div className="mb-6 flex items-baseline justify-between gap-4">
        <h2 className="flex items-baseline gap-4">
          <span className="titre text-3xl text-cuivre">{numero}</span>
          <span className="titre text-3xl text-nuit">{titre}</span>
        </h2>
        {resume && <span className="text-sm text-cuivre-fonce">{resume}</span>}
      </div>
      {!inactive && children}
    </fieldset>
  );
}

function Champ({ id, libelle, erreur, large, children }: { id: string; libelle: string; erreur?: string; large?: boolean; children: React.ReactNode }) {
  return (
    <div className={large ? "sm:col-span-2" : ""}>
      <label htmlFor={id} className="mb-1.5 block text-sm">
        {libelle}
      </label>
      {children}
      {erreur && <p className="mt-1 text-sm text-alerte">{erreur}</p>}
    </div>
  );
}
