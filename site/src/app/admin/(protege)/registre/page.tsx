import type { Metadata } from "next";
import Link from "next/link";
import { exigerMembre } from "@/lib/admin";
import { supabaseConnecte } from "@/lib/supabase/serveur";
import { aujourdhuiParis } from "@/lib/dates";
import { formaterEuros } from "@/lib/montant";
import { bornesMois, moisValide, nomMois } from "@/lib/periode";
import { dateHeure, LIBELLE_STATUT, statutAffiche, type Fiche } from "@/lib/fiche";
import { Pastille } from "@/components/Pastille";

export const metadata: Metadata = { title: "Registre des bons" };

type Filtres = { q?: string; statut?: string; mois?: string };

const STATUTS = ["tous", "actif", "utilise", "expire", "annule"] as const;

type Synthese = {
  vendus_nb: number;
  vendus_centimes: number;
  en_ligne_centimes: number;
  utilises_nb: number;
  utilises_centimes: number;
  encours_nb: number;
  encours_centimes: number;
  expires_nb: number;
  expires_centimes: number;
};

export default async function PageRegistre({ searchParams }: { searchParams: Promise<Filtres> }) {
  await exigerMembre();
  const f = await searchParams;
  const aujourdhui = aujourdhuiParis();
  const mois = moisValide(f.mois) ? f.mois : aujourdhui.slice(0, 7);
  const statut = STATUTS.includes(f.statut as (typeof STATUTS)[number]) ? f.statut! : "tous";
  // Les caractères qui ont un sens dans un filtre PostgREST sont retirés.
  const q = (f.q ?? "").replace(/[,()%*\\:"']/g, " ").trim().slice(0, 60);

  const db = await supabaseConnecte();
  const { du, au } = bornesMois(mois);

  let requete = db
    .from("cartes_cadeaux")
    .select("id, code, reference_papier, montant_centimes, statut, canal, acheteur_nom, beneficiaire_nom, achete_le, expire_le, utilise_le")
    .order("achete_le", { ascending: false })
    .limit(200);
  if (q) {
    const motif = `%${q}%`;
    requete = requete.or(
      ["code", "reference_papier", "acheteur_nom", "beneficiaire_nom", "acheteur_email", "beneficiaire_email"]
        .map((c) => `${c}.ilike.${motif}`)
        .join(","),
    );
  }
  if (statut === "actif") requete = requete.eq("statut", "actif").gte("expire_le", aujourdhui);
  if (statut === "expire") requete = requete.eq("statut", "actif").lt("expire_le", aujourdhui);
  if (statut === "utilise" || statut === "annule") requete = requete.eq("statut", statut);

  const [{ data: bons, error }, { data: synthese }] = await Promise.all([
    requete,
    db.rpc("synthese_bons", { p_du: du, p_au: au < aujourdhui ? au : aujourdhui }),
  ]);
  const s = synthese as Synthese | null;

  const lien = (changes: Filtres) => {
    const p = new URLSearchParams();
    const tout = { q: f.q, statut, mois, ...changes };
    if (tout.q) p.set("q", tout.q);
    if (tout.statut && tout.statut !== "tous") p.set("statut", tout.statut);
    if (tout.mois && tout.mois !== aujourdhui.slice(0, 7)) p.set("mois", tout.mois);
    const t = p.toString();
    return `/admin/registre${t ? `?${t}` : ""}`;
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl">Registre des bons</h1>
          <p className="mt-1 text-anthracite/80">Toutes les cartes cadeaux, en ligne, au comptoir et papier.</p>
        </div>
        <Link href="/admin/sur-place" className="btn">
          Vendre sur place
        </Link>
      </div>

      <section aria-labelledby="titre-synthese" className="mt-8">
        <form className="flex flex-wrap items-center gap-3" action="/admin/registre">
          {f.q && <input type="hidden" name="q" value={f.q} />}
          {statut !== "tous" && <input type="hidden" name="statut" value={statut} />}
          <h2 id="titre-synthese" className="text-xl first-letter:uppercase">
            {nomMois(mois)}
          </h2>
          <label htmlFor="mois" className="sr-only">
            Mois
          </label>
          <input id="mois" type="month" name="mois" defaultValue={mois} max={aujourdhui.slice(0, 7)} className="champ !min-h-10 !w-auto !py-1.5 text-sm" />
          <button className="btn btn-contour !min-h-10 !px-4 text-xs">Afficher</button>
          <a href={`/admin/registre/export?mois=${mois}`} className="ml-auto text-sm text-cuivre-fonce underline underline-offset-2">
            Exporter le mois (tableur)
          </a>
        </form>

        {s ? (
          <dl className="mt-4 grid gap-px bg-trait sm:grid-cols-2 lg:grid-cols-4">
            <Chiffre terme="Vendus" montant={s.vendus_centimes} detail={`${s.vendus_nb} carte${s.vendus_nb > 1 ? "s" : ""}, dont ${formaterEuros(s.en_ligne_centimes)} en ligne`} />
            <Chiffre terme="Encaissés en salle" montant={s.utilises_centimes} detail={`${s.utilises_nb} carte${s.utilises_nb > 1 ? "s" : ""} utilisée${s.utilises_nb > 1 ? "s" : ""}`} accent />
            <Chiffre terme="Encours" montant={s.encours_centimes} detail={`${s.encours_nb} carte${s.encours_nb > 1 ? "s" : ""} valable${s.encours_nb > 1 ? "s" : ""} en fin de période`} />
            <Chiffre terme="Expirés sans usage" montant={s.expires_centimes} detail={`${s.expires_nb} carte${s.expires_nb > 1 ? "s" : ""}`} />
          </dl>
        ) : (
          <p className="mt-4 text-sm text-alerte">Synthèse indisponible.</p>
        )}
      </section>

      <section aria-labelledby="titre-liste" className="mt-10">
        <h2 id="titre-liste" className="sr-only">
          Liste des bons
        </h2>
        <form action="/admin/registre" className="flex flex-col gap-3 sm:flex-row">
          {mois !== aujourdhui.slice(0, 7) && <input type="hidden" name="mois" value={mois} />}
          {statut !== "tous" && <input type="hidden" name="statut" value={statut} />}
          <label htmlFor="q" className="sr-only">
            Rechercher
          </label>
          <input id="q" name="q" type="search" defaultValue={f.q} placeholder="Code, nom ou e-mail" className="champ flex-1" />
          <button className="btn">Rechercher</button>
        </form>

        <nav aria-label="Filtrer par statut" className="mt-4 flex flex-wrap gap-2 text-sm">
          {STATUTS.map((st) => (
            <Link
              key={st}
              href={lien({ statut: st })}
              aria-current={statut === st ? "true" : undefined}
              className={`border px-3 py-1.5 ${statut === st ? "border-nuit bg-nuit text-white" : "border-trait bg-white hover:border-anthracite/40"}`}
            >
              {st === "tous" ? "Tous" : LIBELLE_STATUT[st as Fiche["statut"]]}
            </Link>
          ))}
        </nav>

        {error ? (
          <p className="mt-6 text-alerte">Lecture impossible : {error.message}</p>
        ) : !bons?.length ? (
          <p className="mt-6 bg-white p-6 text-center">{q ? `Aucun bon ne correspond à « ${q} ».` : "Aucun bon pour l’instant."}</p>
        ) : (
          <div className="mt-4 overflow-x-auto bg-white">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-trait text-xs uppercase tracking-wider text-anthracite/60">
                <tr>
                  <th className="px-4 py-3 font-normal">Code</th>
                  <th className="px-4 py-3 font-normal">Pour / de</th>
                  <th className="px-4 py-3 text-right font-normal">Montant</th>
                  <th className="px-4 py-3 font-normal">Acheté le</th>
                  <th className="px-4 py-3 font-normal">Statut</th>
                </tr>
              </thead>
              <tbody>
                {bons.map((b) => {
                  const st = statutAffiche(b.statut, b.expire_le, aujourdhui);
                  return (
                    <tr key={b.id} className="border-b border-trait/70 last:border-0 hover:bg-creme/60">
                      <td className="px-4 py-3">
                        <Link href={`/admin/bons/${b.id}`} className="font-mono text-cuivre-fonce underline-offset-2 hover:underline">
                          {b.code}
                        </Link>
                        {b.canal !== "en_ligne" && <span className="ml-2 text-xs text-anthracite/60">{b.canal === "sur_place" ? "comptoir" : "papier"}</span>}
                      </td>
                      <td className="px-4 py-3">
                        {b.beneficiaire_nom ?? "—"}
                        {b.acheteur_nom && <span className="text-anthracite/60"> · de {b.acheteur_nom}</span>}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">{formaterEuros(b.montant_centimes)}</td>
                      <td className="px-4 py-3 whitespace-nowrap">{dateHeure(b.achete_le).split(" à ")[0]}</td>
                      <td className="px-4 py-3">
                        <Pastille statut={st} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {bons.length === 200 && <p className="p-4 text-center text-xs text-anthracite/60">200 bons affichés au plus : affinez la recherche.</p>}
          </div>
        )}
      </section>
    </div>
  );
}

function Chiffre({ terme, montant, detail, accent }: { terme: string; montant: number; detail: string; accent?: boolean }) {
  return (
    <div className="bg-white p-5">
      <dt className="surtitre text-anthracite/60">{terme}</dt>
      <dd className={`mt-2 text-3xl tabular-nums ${accent ? "text-ok" : ""}`}>{formaterEuros(montant)}</dd>
      <dd className="mt-1 text-xs text-anthracite/70">{detail}</dd>
    </div>
  );
}
