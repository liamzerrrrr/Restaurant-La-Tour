import type { Metadata } from "next";
import Link from "next/link";
import { exigerMembre } from "@/lib/admin";
import { normaliserTable, parNom, type Liaison, type Placement, type Salle } from "@/lib/plan";
import { PlanService } from "./PlanService";
import { supabaseConnecte } from "@/lib/supabase/serveur";
import { aujourdhuiParis, ajouterJours } from "@/lib/dates";
import type { Reservation } from "@/lib/resa";
import { FormAjoutResa, LigneResa, type ContextePlan } from "./Elements";
import { VueSemaine, type JourSemaine } from "./VueSemaine";
import { VueMois, type JourMois } from "./VueMois";
import { HORAIRES } from "@/lib/maison";

export const metadata: Metadata = { title: "Réservations" };

const dateLongue = (jour: string) =>
  new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${jour}T12:00:00Z`));

export default async function PageReservations({ searchParams }: { searchParams: Promise<{ jour?: string; vue?: string }> }) {
  const membre = await exigerMembre();
  const { jour: j, vue } = await searchParams;
  const aujourdhui = aujourdhuiParis();
  const jour = j && /^\d{4}-\d{2}-\d{2}$/.test(j) ? j : aujourdhui;

  const db = await supabaseConnecte();
  if (vue === "semaine") return <PageSemaine jour={jour} aujourdhui={aujourdhui} />;
  if (vue === "mois") return <PageMois jour={jour} aujourdhui={aujourdhui} />;
  const [{ data: resas }, { data: reglages }, { data: fermetures }, { data: sallesBrut }, { data: tablesBrut }, { data: liaisonsBrut }, { data: placementsBrut }] =
    await Promise.all([
      db.from("reservations").select("*").eq("jour", jour).order("heure").order("created_at"),
      db.from("reglages_resa").select("capacite_service").single(),
      db.from("fermetures").select("service, motif").lte("du", jour).gte("au", jour),
      db.from("salles").select("*").order("ordre"),
      db.from("tables_salle").select("*").order("nom"),
      db.from("liaisons_tables").select("table_a, table_b"),
      db.from("resa_tables").select("reservation_id, table_id, service").eq("jour", jour),
    ]);
  const liste = (resas ?? []) as Reservation[];
  const capacite = reglages?.capacite_service ?? 65;

  // Plan de salle (absent tant que la mise à jour de la base n'est pas appliquée).
  const salles = ((sallesBrut ?? []) as Salle[]).filter((s) => s.active);
  const tables = (tablesBrut ?? []).map(normaliserTable).sort(parNom).filter((t) => salles.some((s) => s.id === t.salle_id));
  const liaisons = (liaisonsBrut ?? []) as Liaison[];
  const placements = (placementsBrut ?? []) as Placement[];
  const planActif = tables.some((t) => t.active);
  const nomDe = new Map(liste.map((r) => [r.id, r.nom]));
  const contexte = (r: Reservation): ContextePlan | undefined => {
    if (!planActif) return undefined;
    const prises: Record<string, string> = {};
    for (const p of placements) if (p.service === r.service && p.reservation_id !== r.id) prises[p.table_id] = nomDe.get(p.reservation_id) ?? "réservée";
    return { ids: placements.filter((p) => p.reservation_id === r.id).map((p) => p.table_id), salles, tables, prises };
  };
  const occupantsDe = (s: "midi" | "soir") =>
    Object.fromEntries(
      placements
        .filter((p) => p.service === s)
        .map((p) => {
          const r = liste.find((x) => x.id === p.reservation_id);
          return [p.table_id, { libelle: r ? `${r.nom} (${r.couverts})` : "réservée" }];
        }),
    );

  const services = (["midi", "soir"] as const).map((s) => {
    const actives = liste.filter((r) => r.service === s && r.statut !== "annulee");
    return {
      service: s,
      libelle: s === "midi" ? "Déjeuner" : "Dîner",
      liste: liste.filter((r) => r.service === s),
      couverts: actives.reduce((t, r) => t + r.couverts, 0),
      tables: actives.length,
      aPlacer: planActif ? actives.filter((r) => !placements.some((p) => p.reservation_id === r.id)).length : 0,
      ferme: (fermetures ?? []).find((f) => !f.service || f.service === s),
    };
  });

  return (
    <div>
      <div className="sticky top-0 z-30 -mx-4 -mt-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-2 border-b border-trait bg-creme/95 px-4 pb-3 pt-3 backdrop-blur sm:-mx-5 sm:-mt-10 sm:px-5 sm:pt-5">
        <div className="flex items-baseline gap-3">
          <h1 className="text-2xl first-letter:uppercase sm:text-3xl">{dateLongue(jour)}</h1>
          <p className="text-sm text-anthracite/70">{jour === aujourdhui ? "Aujourd’hui" : jour === ajouterJours(aujourdhui, 1) ? "Demain" : ""}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href={`/admin/reservations?jour=${ajouterJours(jour, -1)}`} className="btn btn-contour !min-h-10 !px-4" aria-label="Jour précédent">
            ‹
          </Link>
          <Link href="/admin/reservations" className="btn btn-contour !min-h-10 !px-4 text-xs">
            Aujourd’hui
          </Link>
          <Link href={`/admin/reservations?jour=${ajouterJours(jour, 1)}`} className="btn btn-contour !min-h-10 !px-4" aria-label="Jour suivant">
            ›
          </Link>
          <form action="/admin/reservations" className="flex">
            <label htmlFor="choix-jour" className="sr-only">
              Aller au
            </label>
            <input id="choix-jour" type="date" name="jour" defaultValue={jour} className="champ !min-h-10 !w-auto !py-1 text-sm" />
            <button className="btn btn-contour !min-h-10 !px-3 text-xs">OK</button>
          </form>
          <Bascule vue="jour" jour={jour} />
        </div>
      </div>

      <section id="ajouter" className="mt-6 scroll-mt-40 border-l-4 border-cuivre bg-white p-5 sm:p-6">
        <h2 className="text-xl">Noter une réservation</h2>
        <p className="mt-1 text-sm text-anthracite/70">
          Un client appelle ou passe : remplissez et touchez « Ajouter ». La table est choisie toute seule. Pour un autre jour, changez la date
          ci-dessus.
          {membre.role === "gerant" && (
            <>
              {" "}
              <Link href="/admin/reservations/plan" className="text-cuivre-fonce underline underline-offset-2">
                Modifier le plan de salle
              </Link>
            </>
          )}
        </p>
        <FormAjoutResa jour={jour} salles={planActif ? salles.filter((s) => tables.some((t) => t.salle_id === s.id && t.active)) : []} />
      </section>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {services.map((s) => (
          <section key={s.service} className="bg-white">
            <header className="flex items-baseline justify-between border-b border-trait px-5 py-4">
              <h2 className="text-xl">{s.libelle}</h2>
              <p className="text-sm">
                <strong className={`text-lg font-normal ${s.couverts > capacite ? "text-alerte" : s.couverts >= capacite * 0.85 ? "text-cuivre-fonce" : "text-ok"}`}>
                  {s.couverts}
                </strong>
                <span className="text-anthracite/60"> / {capacite} couverts · {s.tables} table{s.tables > 1 ? "s" : ""}</span>
              </p>
            </header>
            {s.ferme && <p className="bg-cuivre-pale/60 px-5 py-2 text-sm">Service fermé{s.ferme.motif ? ` : ${s.ferme.motif}` : ""}</p>}
            {s.aPlacer > 0 && (
              <p className="bg-alerte/5 px-5 py-2 text-sm text-alerte">
                {s.aPlacer} réservation{s.aPlacer > 1 ? "s" : ""} sans table : touchez « À placer » pour choisir.
              </p>
            )}
            {planActif && (
              <details className="group">
                <summary className="cursor-pointer list-none border-t border-trait px-5 py-2.5 text-sm text-cuivre-fonce hover:bg-creme-fonce/50">
                  <span className="group-open:hidden">Voir le plan de salle</span>
                  <span className="hidden group-open:inline">Masquer le plan</span>
                </summary>
                <PlanService salles={salles} tables={tables} liaisons={liaisons} occupants={occupantsDe(s.service)} />
              </details>
            )}
            {s.liste.length ? (
              <ul className="divide-y divide-trait">
                {s.liste.map((r) => (
                  <LigneResa key={r.id} r={r} plan={contexte(r)} />
                ))}
              </ul>
            ) : (
              <p className="px-5 py-8 text-center text-sm text-anthracite/60">Aucune réservation.</p>
            )}
          </section>
        ))}
      </div>

    </div>
  );
}

function Bascule({ vue, jour }: { vue: "jour" | "semaine" | "mois"; jour: string }) {
  const style = (actif: boolean) =>
    `inline-flex min-h-10 items-center px-4 text-xs uppercase tracking-wider ${actif ? "bg-nuit text-white" : "bg-white text-anthracite hover:bg-creme-fonce"}`;
  return (
    <span className="inline-flex border border-nuit/20" role="group" aria-label="Affichage">
      <Link href={`/admin/reservations?jour=${jour}`} className={style(vue === "jour")} aria-current={vue === "jour" ? "page" : undefined}>
        Jour
      </Link>
      <Link href={`/admin/reservations?vue=semaine&jour=${jour}`} className={style(vue === "semaine")} aria-current={vue === "semaine" ? "page" : undefined}>
        Semaine
      </Link>
      <Link href={`/admin/reservations?vue=mois&jour=${jour}`} className={style(vue === "mois")} aria-current={vue === "mois" ? "page" : undefined}>
        Mois
      </Link>
    </span>
  );
}

const lundiDe = (jour: string) => {
  const d = new Date(`${jour}T12:00:00Z`).getUTCDay(); // 0 = dimanche
  return ajouterJours(jour, -((d + 6) % 7));
};

const court = (jour: string) =>
  new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${jour}T12:00:00Z`));

async function PageSemaine({ jour, aujourdhui }: { jour: string; aujourdhui: string }) {
  const debut = lundiDe(jour);
  const fin = ajouterJours(debut, 6);
  const db = await supabaseConnecte();
  const [{ data: resas }, { data: reglages }, { data: fermetures }] = await Promise.all([
    db.from("reservations").select("jour, service, couverts, statut").gte("jour", debut).lte("jour", fin),
    db.from("reglages_resa").select("capacite_service").single(),
    db.from("fermetures").select("du, au, service").lte("du", fin).gte("au", debut),
  ]);
  const capacite = reglages?.capacite_service ?? 65;

  const jours: JourSemaine[] = Array.from({ length: 7 }, (_, i) => {
    const d = ajouterJours(debut, i);
    const caseDe = (s: "midi" | "soir") => {
      const actives = (resas ?? []).filter((r) => r.jour === d && r.service === s && r.statut !== "annulee");
      return {
        couverts: actives.reduce((t, r) => t + r.couverts, 0),
        tables: actives.length,
        ferme: (fermetures ?? []).some((f) => f.du <= d && f.au >= d && (!f.service || f.service === s)),
      };
    };
    return { jour: d, libelle: court(d), estAujourdhui: d === aujourdhui, midi: caseDe("midi"), soir: caseDe("soir") };
  });

  const titre = `Semaine du ${new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${debut}T12:00:00Z`))}`;

  return (
    <div>
      <div className="sticky top-0 z-30 -mx-4 -mt-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-2 border-b border-trait bg-creme/95 px-4 pb-3 pt-3 backdrop-blur sm:-mx-5 sm:-mt-10 sm:px-5 sm:pt-5">
        <div>
          <h1 className="text-2xl sm:text-3xl">{titre}</h1>
          <p className="mt-0.5 text-sm text-anthracite/70">Touchez un jour pour voir le détail.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href={`/admin/reservations?vue=semaine&jour=${ajouterJours(debut, -7)}`} className="btn btn-contour !min-h-10 !px-4" aria-label="Semaine précédente">
            ‹
          </Link>
          <Link href="/admin/reservations?vue=semaine" className="btn btn-contour !min-h-10 !px-4 text-xs">
            Cette semaine
          </Link>
          <Link href={`/admin/reservations?vue=semaine&jour=${ajouterJours(debut, 7)}`} className="btn btn-contour !min-h-10 !px-4" aria-label="Semaine suivante">
            ›
          </Link>
          <Bascule vue="semaine" jour={jour} />
        </div>
      </div>
      <VueSemaine jours={jours} capacite={capacite} />
    </div>
  );
}

const moisApres = (premier: string, n: number) => {
  const d = new Date(`${premier}T12:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + n, 1);
  return d.toISOString().slice(0, 10);
};

async function PageMois({ jour, aujourdhui }: { jour: string; aujourdhui: string }) {
  const premier = `${jour.slice(0, 7)}-01`;
  const dernier = ajouterJours(moisApres(premier, 1), -1);
  const debut = lundiDe(premier);
  const fin = ajouterJours(lundiDe(dernier), 6);
  const db = await supabaseConnecte();
  const [{ data: resas }, { data: reglages }, { data: fermetures }] = await Promise.all([
    db.from("reservations").select("jour, service, couverts, statut").gte("jour", premier).lte("jour", dernier),
    db.from("reglages_resa").select("capacite_service").single(),
    db.from("fermetures").select("du, au, service").lte("du", dernier).gte("au", premier),
  ]);
  const capacite = reglages?.capacite_service ?? 65;
  const actives = (resas ?? []).filter((r) => r.statut !== "annulee");

  const nbJours = Math.round((Date.parse(`${fin}T12:00:00Z`) - Date.parse(`${debut}T12:00:00Z`)) / 86400000) + 1;
  const jours: JourMois[] = Array.from({ length: nbJours }, (_, i) => {
    const d = ajouterJours(debut, i);
    const horaire = HORAIRES.semaine[(new Date(`${d}T12:00:00Z`).getUTCDay() + 6) % 7];
    const caseDe = (s: "midi" | "soir") => {
      const liste = actives.filter((r) => r.jour === d && r.service === s);
      return {
        couverts: liste.reduce((t, r) => t + r.couverts, 0),
        tables: liste.length,
        ferme: !horaire[s] || (fermetures ?? []).some((f) => f.du <= d && f.au >= d && (!f.service || f.service === s)),
      };
    };
    return {
      jour: d,
      numero: Number(d.slice(8)),
      dansLeMois: d >= premier && d <= dernier,
      estAujourdhui: d === aujourdhui,
      passe: d < aujourdhui,
      midi: caseDe("midi"),
      soir: caseDe("soir"),
    };
  });

  const total = (s?: "midi" | "soir") => actives.filter((r) => !s || r.service === s).reduce((t, r) => t + r.couverts, 0);
  const aVenir = actives.filter((r) => r.jour >= aujourdhui).reduce((t, r) => t + r.couverts, 0);
  const titre = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${premier}T12:00:00Z`));

  return (
    <div>
      <div className="sticky top-0 z-30 -mx-4 -mt-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-2 border-b border-trait bg-creme/95 px-4 pb-3 pt-3 backdrop-blur sm:-mx-5 sm:-mt-10 sm:px-5 sm:pt-5">
        <h1 className="text-2xl first-letter:uppercase sm:text-3xl">{titre}</h1>
        <div className="flex flex-wrap items-center gap-2">
          <Link href={`/admin/reservations?vue=mois&jour=${moisApres(premier, -1)}`} className="btn btn-contour !min-h-10 !px-4" aria-label="Mois précédent">
            ‹
          </Link>
          <Link href="/admin/reservations?vue=mois" className="btn btn-contour !min-h-10 !px-4 text-xs">
            Ce mois
          </Link>
          <Link href={`/admin/reservations?vue=mois&jour=${moisApres(premier, 1)}`} className="btn btn-contour !min-h-10 !px-4" aria-label="Mois suivant">
            ›
          </Link>
          <Bascule vue="mois" jour={jour} />
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
        {[
          { t: "Couverts du mois", v: total() },
          { t: "Réservations", v: actives.length },
          { t: "Midi / soir", v: `${total("midi")} / ${total("soir")}` },
          { t: "Encore à venir", v: aVenir },
        ].map((x) => (
          <div key={x.t} className="bg-white px-4 py-3">
            <dt className="text-xs text-anthracite/60">{x.t}</dt>
            <dd className="text-2xl tabular-nums">{x.v}</dd>
          </div>
        ))}
      </dl>

      <VueMois jours={jours} capacite={capacite} />
    </div>
  );
}
