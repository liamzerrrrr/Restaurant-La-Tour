import type { Metadata } from "next";
import Link from "next/link";
import { exigerMembre } from "@/lib/admin";
import { supabaseConnecte } from "@/lib/supabase/serveur";
import { aujourdhuiParis } from "@/lib/dates";
import { Commande, type LigneCommande } from "./Elements";

export const metadata: Metadata = { title: "Commandes de foie gras" };

const jourLong = (iso: string) =>
  new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));

export default async function PageCommandes({ searchParams }: { searchParams: Promise<{ vue?: string }> }) {
  const membre = await exigerMembre();
  const { vue } = await searchParams;
  const passees = vue === "passees";
  const aujourdhui = aujourdhuiParis();
  const db = await supabaseConnecte();
  let requete = db
    .from("commandes")
    .select("id, numero, retrait, nom, telephone, message, nb_tradition, nb_truffe, total_euros, statut")
    .order("retrait", { ascending: !passees })
    .order("numero");
  requete = passees ? requete.lt("retrait", aujourdhui) : requete.gte("retrait", aujourdhui);
  const { data } = await requete;
  const commandes = (data ?? []) as (LigneCommande & { retrait: string })[];

  const jours = [...new Set(commandes.map((c) => c.retrait))];
  const actives = commandes.filter((c) => c.statut !== "annulee");
  const aPreparer = actives.filter((c) => c.statut === "confirmee");
  const somme = (liste: LigneCommande[], k: "nb_tradition" | "nb_truffe") => liste.reduce((t, c) => t + c[k], 0);

  return (
    <div className="grid min-w-0 grid-cols-1 gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl">Foie gras de Noël</h1>
          <p className="mt-1 text-anthracite/70">Commandes passées sur le site, à régler au retrait.</p>
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          <Link href={passees ? "/admin/commandes" : "/admin/commandes?vue=passees"} className="min-h-10 border border-trait bg-white px-3.5 py-2">
            {passees ? "Voir les retraits à venir" : "Voir les retraits passés"}
          </Link>
          {membre.role === "gerant" && (
            <Link href="/admin/commandes/reglages" className="min-h-10 border border-trait bg-white px-3.5 py-2">
              Prix, stock et dates
            </Link>
          )}
          <a href="/foie-gras" target="_blank" className="min-h-10 border border-trait bg-white px-3.5 py-2">
            Voir la page du site
          </a>
        </div>
      </div>

      {!passees && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="bg-white px-5 py-4">
            <p className="text-sm text-anthracite/65">Traditionnelles à préparer</p>
            <p className="text-3xl tabular-nums">{somme(aPreparer, "nb_tradition")}</p>
          </div>
          <div className="bg-white px-5 py-4">
            <p className="text-sm text-anthracite/65">Truffe à préparer</p>
            <p className="text-3xl tabular-nums">{somme(aPreparer, "nb_truffe")}</p>
          </div>
          <div className="col-span-2 bg-white px-5 py-4 sm:col-span-1">
            <p className="text-sm text-anthracite/65">Commandes à retirer</p>
            <p className="text-3xl tabular-nums">{aPreparer.length}</p>
          </div>
        </div>
      )}

      {jours.length === 0 && <p className="bg-white px-5 py-8 text-center text-anthracite/60">{passees ? "Aucun retrait passé." : "Aucune commande à venir pour l’instant."}</p>}

      {jours.map((j) => {
        const duJour = commandes.filter((c) => c.retrait === j);
        const restantes = duJour.filter((c) => c.statut === "confirmee");
        return (
          <section key={j} className="min-w-0 bg-white">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-trait px-5 py-4">
              <h2 className="text-lg first-letter:uppercase">
                {jourLong(j)}
                {j === aujourdhui && <span className="ml-2 text-sm text-cuivre-fonce">aujourd’hui</span>}
              </h2>
              <p className="text-sm text-anthracite/65">
                {somme(restantes, "nb_tradition")} trad. · {somme(restantes, "nb_truffe")} truffe à remettre
              </p>
            </div>
            <ul className="divide-y divide-trait">
              {duJour.map((c) => (
                <Commande key={c.id} c={c} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
