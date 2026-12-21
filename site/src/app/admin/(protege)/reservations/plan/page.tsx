import type { Metadata } from "next";
import Link from "next/link";
import { exigerGerant } from "@/lib/admin";
import { supabaseConnecte } from "@/lib/supabase/serveur";
import { normaliserTable, parNom, type Liaison, type Salle } from "@/lib/plan";
import { EditeurPlan } from "./EditeurPlan";

export const metadata: Metadata = { title: "Plan de salle" };

export default async function PagePlan({ searchParams }: { searchParams: Promise<{ salle?: string }> }) {
  await exigerGerant();
  const { salle } = await searchParams;
  const db = await supabaseConnecte();
  const [{ data: salles }, { data: tables }, { data: liaisons }] = await Promise.all([
    db.from("salles").select("*").order("ordre"),
    db.from("tables_salle").select("*").order("nom"),
    db.from("liaisons_tables").select("table_a, table_b"),
  ]);

  return (
    <div className="mx-auto max-w-6xl">
      <Link href="/admin/parametres" className="text-sm text-cuivre-fonce underline-offset-2 hover:underline">
        ← Réglages
      </Link>
      <h1 className="mt-4 text-3xl">Plan de salle</h1>
      <p className="mt-2 max-w-3xl text-anthracite/80">
        Faites glisser les tables pour les placer, touchez-en une pour changer son nombre de places ou dire à quelles tables on peut la coller. Le site
        attribue tout seul une table, ou plusieurs tables collées, à chaque réservation.
      </p>
      {salles?.length ? (
        <EditeurPlan
          salles={salles as Salle[]}
          tables={(tables ?? []).map(normaliserTable).sort(parNom)}
          liaisons={(liaisons ?? []) as Liaison[]}
          salleInitiale={salle && salles.some((s) => s.id === salle) ? salle : salles[0].id}
        />
      ) : (
        <p className="mt-8 bg-white p-6">Aucune salle : la mise à jour de la base n’a pas encore été appliquée.</p>
      )}
    </div>
  );
}
