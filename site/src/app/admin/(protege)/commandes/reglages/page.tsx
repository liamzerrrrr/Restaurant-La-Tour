import type { Metadata } from "next";
import Link from "next/link";
import { exigerGerant } from "@/lib/admin";
import { supabaseConnecte } from "@/lib/supabase/serveur";
import { FormReglagesCommandes } from "../Elements";

export const metadata: Metadata = { title: "Foie gras : réglages" };

export default async function PageReglagesCommandes() {
  await exigerGerant();
  const db = await supabaseConnecte();
  const [{ data: r }, { data: stock }] = await Promise.all([db.from("reglages_commandes").select("*").single(), db.rpc("stock_foie_gras").single()]);
  const s = stock as { tradition: number | null; truffe: number | null } | null;
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/admin/commandes" className="text-sm text-cuivre-fonce underline underline-offset-2">
        ← Commandes de foie gras
      </Link>
      <h1 className="mt-3 text-3xl">Foie gras : prix, stock et dates</h1>
      {(s?.tradition !== null || s?.truffe !== null) && (
        <p className="mt-2 text-anthracite/75">
          Il reste {s?.tradition ?? "∞"} traditionnelle(s) et {s?.truffe ?? "∞"} à la truffe à vendre.
        </p>
      )}
      {r ? (
        <FormReglagesCommandes
          r={{
            ouvertes: r.commandes_ouvertes,
            retraitDu: r.retrait_du,
            retraitAu: r.retrait_au,
            delaiJours: r.delai_jours,
            prixTradition: r.prix_tradition,
            prixTruffe: r.prix_truffe,
            stockTradition: r.stock_tradition,
            stockTruffe: r.stock_truffe,
          }}
        />
      ) : (
        <p className="mt-8 text-alerte">Réglages introuvables : la mise à jour de la base n’a pas encore été appliquée.</p>
      )}
    </div>
  );
}
