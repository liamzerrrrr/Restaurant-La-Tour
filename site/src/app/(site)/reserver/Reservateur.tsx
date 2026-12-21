"use client";

import { useActionState, useEffect, useMemo, useRef, useState, useTransition } from "react";
import {
  chargerCreneaux,
  chargerEspaces,
  chargerMois,
  chargerPeriode,
  envoyerReservation,
  type Creneau,
  type Espace,
  type EtatReservation,
  type Jour,
} from "./actions";

type Modification = { jeton: string; couverts: number; nom: string };
type Service = "midi" | "soir";
export type Initial = { couverts?: number; jour?: string; service?: Service };

const NB_JOURS_BANDEAU = 21;
const JOURS_COURTS = ["L", "M", "M", "J", "V", "S", "D"];

const utc = (jour: string) => new Date(`${jour}T12:00:00Z`);
const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("fr-FR", { timeZone: "UTC", ...o });
const jourCourt = (j: string) => fmt({ weekday: "short" }).format(utc(j)).replace(".", "");
const moisCourt = (j: string) => fmt({ month: "short" }).format(utc(j)).replace(".", "");
const dateLongue = (j: string) => fmt({ weekday: "long", day: "numeric", month: "long" }).format(utc(j));
const dateMoyenne = (j: string) => fmt({ weekday: "short", day: "numeric", month: "short" }).format(utc(j));
const nomMois = (mois: string) => fmt({ month: "long", year: "numeric" }).format(utc(`${mois}-15`));
const ajouter = (j: string, n: number) => {
  const d = utc(j);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const decalerMois = (mois: string, n: number) => {
  const [a, m] = mois.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1 + n, 1)).toISOString().slice(0, 7);
};
const heureLisible = (h: string) => h.replace(":", " h ");

/**
 * Réservation en un écran, sur le modèle des meilleures applications (OpenTable,
 * Airbnb) : nombre de personnes, bandeau des prochains jours et créneaux sont
 * visibles ensemble, avec des choix par défaut ; les coordonnées viennent ensuite.
 */
export function Reservateur({
  maxCouverts,
  aujourdhui,
  horizonJours,
  modification,
  initial,
}: {
  maxCouverts: number;
  aujourdhui: string;
  horizonJours: number;
  modification?: Modification;
  initial?: Initial;
}) {
  const [couverts, setCouverts] = useState(Math.min(modification?.couverts ?? initial?.couverts ?? 2, maxCouverts));
  const [jours, setJours] = useState<Jour[] | null>(null);
  const [jour, setJour] = useState<string | null>(initial?.jour ?? null);
  const [service, setService] = useState<Service | null>(initial?.service ?? null);
  const [creneaux, setCreneaux] = useState<Creneau[] | null>(null);
  const [heure, setHeure] = useState<string | null>(null);
  const [espaces, setEspaces] = useState<Espace[] | null>(null);
  const [salle, setSalle] = useState(""); // "" = peu importe
  const [etape, setEtape] = useState<"choix" | "coordonnees">("choix");
  const [calendrier, setCalendrier] = useState(false);
  const [chargeJours, demarrerJours] = useTransition();
  const [chargeCreneaux, demarrerCreneaux] = useTransition();
  const [etat, envoyer, enCours] = useActionState<EtatReservation, FormData>(envoyerReservation, {});
  const [coord, setCoord] = useState({ nom: "", telephone: "", email: "", message: "" });
  const haut = useRef<HTMLDivElement>(null);
  const lier = (k: keyof typeof coord) => ({
    value: coord[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setCoord({ ...coord, [k]: e.target.value }),
  });

  // Bandeau des prochains jours, recalculé quand le nombre de personnes change.
  useEffect(() => {
    demarrerJours(async () => {
      const liste = await chargerPeriode(aujourdhui, NB_JOURS_BANDEAU, couverts);
      setJours(liste);
      setJour((actuel) => {
        if (actuel && (actuel > ajouter(aujourdhui, NB_JOURS_BANDEAU - 1) || liste.find((l) => l.jour === actuel)?.disponible)) return actuel;
        return liste.find((l) => l.disponible)?.jour ?? actuel;
      });
    });
  }, [couverts, aujourdhui]);

  // Créneaux du jour choisi.
  useEffect(() => {
    if (!jour) return;
    setCreneaux(null);
    setHeure(null);
    demarrerCreneaux(async () => {
      const liste = await chargerCreneaux(jour, couverts, modification?.jeton, salle || undefined);
      setCreneaux(liste);
      setService((s) => {
        const libres = (x: Service) => liste.some((c) => c.service === x && c.disponible);
        if (s && libres(s)) return s;
        return libres("midi") ? "midi" : libres("soir") ? "soir" : (liste[0]?.service ?? null);
      });
    });
  }, [jour, couverts, modification?.jeton, salle]);

  // Espaces (salle, véranda, terrasse, bar) pour le service affiché. Pas en modification : l'espace reste celui choisi.
  useEffect(() => {
    if (!jour || !service || modification) return;
    let actuel = true;
    chargerEspaces(jour, service, couverts).then((liste) => {
      if (!actuel) return;
      setEspaces(liste);
      setSalle((s) => (s && !liste.some((e) => e.id === s) ? "" : s));
    });
    return () => {
      actuel = false;
    };
  }, [jour, service, couverts, modification]);

  const services = useMemo(() => (["midi", "soir"] as const).filter((s) => creneaux?.some((c) => c.service === s)), [creneaux]);
  const visibles = creneaux?.filter((c) => c.service === service) ?? [];
  const aucunLibre = creneaux !== null && !creneaux.some((c) => c.disponible);
  const jourHorsBandeau = jour && jours && !jours.some((j) => j.jour === jour);
  const nomEspace = espaces?.find((e) => e.id === salle)?.nom;
  const resume = jour && heure ? `${dateMoyenne(jour)} · ${heureLisible(heure)} · ${couverts} pers.${nomEspace ? ` · ${nomEspace}` : ""}` : null;

  const continuer = () => {
    setEtape("coordonnees");
    setTimeout(() => haut.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
  };

  return (
    <div ref={haut} className="mt-10 scroll-mt-28">
      <form action={envoyer}>
        <input type="hidden" name="couverts" value={couverts} />
        <input type="hidden" name="jour" value={jour ?? ""} />
        <input type="hidden" name="heure" value={heure ?? ""} />
        <input type="hidden" name="salle" value={salle} />
        {modification && <input type="hidden" name="jeton" value={modification.jeton} />}
        <div className="absolute -left-[9999px]" aria-hidden>
          <label>
            Ne pas remplir <input name="site" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        {etape === "choix" ? (
          <div className="bg-papier shadow-[0_30px_60px_-30px_rgb(36_39_43/0.25)]">
            {/* Personnes */}
            <section aria-labelledby="t-couverts" className="flex flex-wrap items-center justify-between gap-4 border-b border-trait px-5 py-5 sm:px-8">
              <h2 id="t-couverts" className="titre text-2xl text-nuit">
                Combien serez-vous ?
              </h2>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setCouverts((c) => Math.max(1, c - 1))}
                  disabled={couverts <= 1}
                  aria-label="Une personne de moins"
                  className="flex size-11 items-center justify-center rounded-full border border-trait text-xl transition-colors hover:border-cuivre disabled:opacity-30"
                >
                  −
                </button>
                <p className="w-28 text-center text-lg" aria-live="polite">
                  {couverts} personne{couverts > 1 ? "s" : ""}
                </p>
                <button
                  type="button"
                  onClick={() => setCouverts((c) => Math.min(maxCouverts, c + 1))}
                  disabled={couverts >= maxCouverts}
                  aria-label="Une personne de plus"
                  className="flex size-11 items-center justify-center rounded-full border border-trait text-xl transition-colors hover:border-cuivre disabled:opacity-30"
                >
                  +
                </button>
              </div>
              {couverts >= maxCouverts && <p className="w-full text-right text-sm text-anthracite/70">Plus de {maxCouverts} ? Appelez-nous, nous organisons votre tablée.</p>}
            </section>

            {/* Jour */}
            <section aria-labelledby="t-jour" className="border-b border-trait py-5">
              <div className="flex items-baseline justify-between gap-4 px-5 sm:px-8">
                <h2 id="t-jour" className="titre text-2xl text-nuit">
                  Quel jour ?
                </h2>
                <button type="button" onClick={() => setCalendrier((v) => !v)} aria-expanded={calendrier} className="text-sm text-cuivre-fonce underline underline-offset-4">
                  {calendrier ? "Fermer le calendrier" : "Autre date"}
                </button>
              </div>
              <div className={`mt-4 flex snap-x gap-2 overflow-x-auto px-5 pb-2 sm:px-8 ${chargeJours ? "opacity-50" : ""}`} role="listbox" aria-label="Prochains jours">
                {(jours ?? Array.from({ length: 10 }, (_, i) => ({ jour: ajouter(aujourdhui, i), disponible: false }))).map((j) => {
                  const actif = j.jour === jour;
                  return (
                    <button
                      key={j.jour}
                      type="button"
                      role="option"
                      aria-selected={actif}
                      disabled={!j.disponible}
                      onClick={() => setJour(j.jour)}
                      className={`flex w-[4.6rem] shrink-0 snap-start flex-col items-center border py-3 transition-colors ${
                        actif ? "border-nuit bg-nuit text-creme" : j.disponible ? "border-trait hover:border-cuivre" : "border-trait/60 text-anthracite/30"
                      }`}
                    >
                      <span className="text-xs uppercase tracking-wider">{j.jour === aujourdhui ? "Auj." : jourCourt(j.jour)}</span>
                      <span className="titre text-2xl leading-tight">{Number(j.jour.slice(8))}</span>
                      <span className={`text-[0.7rem] ${actif ? "text-creme/70" : ""}`}>{jours && !j.disponible ? "complet" : moisCourt(j.jour)}</span>
                    </button>
                  );
                })}
              </div>
              {jourHorsBandeau && !calendrier && <p className="mt-2 px-5 text-sm text-cuivre-fonce sm:px-8">Date choisie : {dateLongue(jour!)}</p>}
              {calendrier && (
                <Calendrier
                  aujourdhui={aujourdhui}
                  horizonJours={horizonJours}
                  couverts={couverts}
                  jour={jour}
                  onChoix={(j) => {
                    setJour(j);
                    setCalendrier(false);
                  }}
                />
              )}
            </section>

            {/* Espace : salle, véranda, terrasse, bar */}
            {espaces && espaces.length > 1 && (
              <section aria-labelledby="t-espace" className="border-b border-trait px-5 py-5 sm:px-8">
                <h2 id="t-espace" className="titre text-2xl text-nuit">
                  Où souhaitez-vous vous installer ?
                </h2>
                <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label="Espace">
                  {[{ id: "", nom: "Peu importe", disponible: true }, ...espaces].map((e) => {
                    const actif = salle === e.id;
                    return (
                      <button
                        key={e.id || "indifferent"}
                        type="button"
                        role="radio"
                        aria-checked={actif}
                        disabled={!e.disponible}
                        onClick={() => setSalle(e.id)}
                        className={`min-h-11 border px-4 py-2 text-[0.95rem] transition-colors ${
                          actif ? "border-nuit bg-nuit text-creme" : e.disponible ? "border-trait hover:border-cuivre" : "border-trait/60 text-anthracite/30"
                        }`}
                      >
                        {e.nom}
                        {!e.disponible && <span className="ml-1.5 text-xs">· complet</span>}
                      </button>
                    );
                  })}
                </div>
                {service && espaces.some((e) => !e.disponible) && (
                  <p className="mt-2 text-sm text-anthracite/60">Disponibilités pour le {service === "midi" ? "déjeuner" : "dîner"}.</p>
                )}
              </section>
            )}

            {/* Heure */}
            <section aria-labelledby="t-heure" className="px-5 py-5 sm:px-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 id="t-heure" className="titre text-2xl text-nuit">
                  À quelle heure ?
                </h2>
                {services.length > 1 && (
                  <div role="tablist" aria-label="Service" className="flex rounded-full border border-trait p-1 text-sm">
                    {services.map((s) => (
                      <button
                        key={s}
                        type="button"
                        role="tab"
                        aria-selected={service === s}
                        onClick={() => {
                          setService(s);
                          setHeure(null);
                        }}
                        className={`rounded-full px-5 py-1.5 transition-colors ${service === s ? "bg-nuit text-creme" : "hover:text-cuivre-fonce"}`}
                      >
                        {s === "midi" ? "Déjeuner" : "Dîner"}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-4 min-h-28" aria-live="polite">
                {!jour ? (
                  <p className="text-anthracite/60">Choisissez un jour.</p>
                ) : chargeCreneaux || creneaux === null ? (
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-6" aria-hidden>
                    {Array.from({ length: 6 }, (_, i) => (
                      <span key={i} className="h-12 animate-pulse bg-creme-fonce" />
                    ))}
                  </div>
                ) : aucunLibre ? (
                  <p>
                    Plus de table libre ce jour-là pour {couverts} personne{couverts > 1 ? "s" : ""}. Essayez un autre jour, ou appelez-nous : il y a
                    parfois des désistements.
                  </p>
                ) : (
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                    {visibles.map((c) => (
                      <button
                        key={c.heure}
                        type="button"
                        disabled={!c.disponible}
                        onClick={() => setHeure(c.heure)}
                        aria-pressed={heure === c.heure}
                        className={`h-12 border text-[0.95rem] tabular-nums transition-colors ${
                          heure === c.heure
                            ? "border-nuit bg-nuit text-creme"
                            : c.disponible
                              ? "border-trait hover:border-cuivre"
                              : "border-trait/60 text-anthracite/30 line-through"
                        }`}
                      >
                        {heureLisible(c.heure)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Barre de validation, collée en bas de l'écran sur téléphone */}
            <div className="sticky bottom-0 z-10 flex items-center justify-between gap-4 border-t border-trait bg-creme/95 px-5 py-4 backdrop-blur sm:px-8">
              <p className={`text-sm sm:text-base ${resume ? "text-nuit" : "text-anthracite/50"}`}>{resume ?? "Choisissez un créneau"}</p>
              <button type="button" onClick={continuer} disabled={!heure} className="btn shrink-0">
                Continuer
              </button>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <div className="order-2 bg-papier p-6 shadow-[0_30px_60px_-30px_rgb(36_39_43/0.25)] sm:p-8 lg:order-1">
              {modification ? (
                <>
                  <h2 className="titre text-3xl text-nuit">Confirmer la modification</h2>
                  <p className="mt-3">
                    Réservation au nom de <strong className="font-normal text-nuit">{modification.nom}</strong>. Vous recevrez une nouvelle confirmation
                    par e-mail.
                  </p>
                </>
              ) : (
                <>
                  <h2 className="titre text-3xl text-nuit">Vos coordonnées</h2>
                  <div className="mt-6 grid gap-5 sm:grid-cols-2">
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
                </>
              )}
              {etat.erreur && (
                <p role="alert" className="mt-6 border-l-2 border-alerte bg-creme-fonce px-4 py-3 text-alerte">
                  {etat.erreur}
                </p>
              )}
              <button className="btn mt-8 w-full sm:w-auto" disabled={enCours}>
                {enCours ? "Un instant…" : modification ? "Confirmer la modification" : "Confirmer la réservation"}
              </button>
              {!modification && (
                <p className="mt-4 text-xs text-anthracite/60">
                  Confirmation immédiate par e-mail, puis un rappel la veille. Vos coordonnées servent uniquement à gérer votre réservation.
                </p>
              )}
            </div>

            <aside className="order-1 self-start bg-nuit p-6 text-creme sm:p-8 lg:order-2">
              <p className="surtitre text-or">Votre table</p>
              {jour && heure && (
                <dl className="mt-5 space-y-4">
                  <div>
                    <dt className="sr-only">Date</dt>
                    <dd className="titre text-3xl first-letter:uppercase">{dateLongue(jour)}</dd>
                  </div>
                  <div className="flex gap-8">
                    <div>
                      <dt className="text-xs uppercase tracking-wider text-creme/60">Heure</dt>
                      <dd className="titre mt-1 text-2xl">{heureLisible(heure)}</dd>
                    </div>
                    <div>
                      <dt className="text-xs uppercase tracking-wider text-creme/60">Personnes</dt>
                      <dd className="titre mt-1 text-2xl">{couverts}</dd>
                    </div>
                    {nomEspace && (
                      <div>
                        <dt className="text-xs uppercase tracking-wider text-creme/60">Espace</dt>
                        <dd className="titre mt-1 text-2xl">{nomEspace}</dd>
                      </div>
                    )}
                  </div>
                </dl>
              )}
              <button type="button" onClick={() => setEtape("choix")} className="mt-6 text-sm text-or-pale underline underline-offset-4">
                Modifier le jour ou l’heure
              </button>
              <p className="mt-6 border-t border-creme/15 pt-5 text-sm leading-relaxed text-creme/70">
                Restaurant La Tour, 4 rue Marcelle Huc et Résistants, Montady. Dernière commande à 13 h 15 le midi, 20 h 30 le soir.
              </p>
            </aside>
          </div>
        )}
      </form>
    </div>
  );
}

function Calendrier({
  aujourdhui,
  horizonJours,
  couverts,
  jour,
  onChoix,
}: {
  aujourdhui: string;
  horizonJours: number;
  couverts: number;
  jour: string | null;
  onChoix: (j: string) => void;
}) {
  const [mois, setMois] = useState((jour ?? aujourdhui).slice(0, 7));
  const [jours, setJours] = useState<Jour[]>([]);
  const [charge, demarrer] = useTransition();
  const moisMax = ajouter(aujourdhui, horizonJours).slice(0, 7);

  useEffect(() => {
    demarrer(async () => setJours(await chargerMois(mois, couverts)));
  }, [mois, couverts]);

  const dispo = useMemo(() => new Map(jours.map((j) => [j.jour, j.disponible])), [jours]);
  const grille = useMemo(() => {
    const [a, m] = mois.split("-").map(Number);
    const decalage = (new Date(Date.UTC(a, m - 1, 1)).getUTCDay() + 6) % 7;
    const nb = new Date(Date.UTC(a, m, 0)).getUTCDate();
    return [...Array(decalage).fill(null), ...Array.from({ length: nb }, (_, i) => `${mois}-${String(i + 1).padStart(2, "0")}`)] as (string | null)[];
  }, [mois]);

  return (
    <div className="mx-5 mt-4 max-w-sm border border-trait p-4 sm:mx-8">
      <div className="flex items-center justify-between">
        <button type="button" onClick={() => setMois(decalerMois(mois, -1))} disabled={mois <= aujourdhui.slice(0, 7)} aria-label="Mois précédent" className="size-9 disabled:opacity-30">
          ‹
        </button>
        <p className="titre text-xl text-nuit first-letter:uppercase">{nomMois(mois)}</p>
        <button type="button" onClick={() => setMois(decalerMois(mois, 1))} disabled={mois >= moisMax} aria-label="Mois suivant" className="size-9 disabled:opacity-30">
          ›
        </button>
      </div>
      <div className={`mt-3 grid grid-cols-7 gap-1 text-center ${charge ? "opacity-40" : ""}`}>
        {JOURS_COURTS.map((j, i) => (
          <span key={i} className="pb-1 text-xs text-anthracite/50" aria-hidden>
            {j}
          </span>
        ))}
        {grille.map((d, i) =>
          d ? (
            <button
              key={d}
              type="button"
              disabled={!dispo.get(d)}
              onClick={() => onChoix(d)}
              aria-label={`${dateLongue(d)}${dispo.get(d) ? "" : ", complet ou fermé"}`}
              className={`aspect-square text-sm ${d === jour ? "bg-nuit text-creme" : dispo.get(d) ? "hover:bg-cuivre-pale" : "text-anthracite/25 line-through"}`}
            >
              {Number(d.slice(8))}
            </button>
          ) : (
            <span key={`v${i}`} />
          ),
        )}
      </div>
    </div>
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
