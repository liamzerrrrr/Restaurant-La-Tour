import type { Metadata } from "next";
import Link from "next/link";
import { exigerGerant } from "@/lib/admin";
import { supabaseConnecte } from "@/lib/supabase/serveur";
import { aujourdhuiParis } from "@/lib/dates";
import { FormFermeture, FormReglagesResa, SupprimerFermeture } from "./Formulaires";

export const metadata: Metadata = { title: "Fermer un jour · horaires" };

export default async function PageReglagesResa() {
  await exigerGerant();
  const db = await supabaseConnecte();
  const [{ data: reglages }, { data: horaires }, { data: fermetures }] = await Promise.all([
    db.from("reglages_resa").select("*").single(),
    db.from("horaires_resa").select("*").order("jour_semaine").order("service"),
    db.from("fermetures").select("*").gte("au", aujourdhuiParis()).order("du"),
  ]);

  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/admin/reservations" className="text-sm text-cuivre-fonce underline-offset-2 hover:underline">
        ← Réservations
      </Link>
      <h1 className="mt-4 text-3xl">Fermer un jour · horaires</h1>
      <p className="mt-2 text-anthracite/80">Bloquez un service ou un jour (congés, privatisation…), puis réglez si besoin les horaires et le nombre de couverts.</p>
      <section className="mt-8 bg-white p-6 sm:p-8">
        <h2 className="text-xl">Bloquer un service ou fermer un jour</h2>
        <p className="mt-1 text-sm text-anthracite/70">Congés, privatisation, jour férié… Les créneaux concernés ne sont plus proposés en ligne.</p>
        <FormFermeture min={aujourdhuiParis()} />
        {fermetures?.length ? (
          <ul className="mt-6 divide-y divide-trait border-t border-trait">
            {fermetures.map((f) => (
              <li key={f.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <span>
                  {f.du === f.au ? `Le ${f.du.split("-").reverse().join("/")}` : `Du ${f.du.split("-").reverse().join("/")} au ${f.au.split("-").reverse().join("/")}`}
                  {" · "}
                  {f.service === "midi" ? "midi" : f.service === "soir" ? "soir" : "journée entière"}
                  {f.motif && <span className="text-anthracite/60"> · {f.motif}</span>}
                </span>
                <SupprimerFermeture id={f.id} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-6 text-sm text-anthracite/60">Aucune fermeture à venir.</p>
        )}
      </section>

      <h2 className="mt-10 text-xl">Horaires et capacité</h2>
      {reglages && horaires && <FormReglagesResa reglages={reglages} horaires={horaires} />}

    </div>
  );
}
