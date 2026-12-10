import type { Metadata } from "next";
import Link from "next/link";
import { exigerGerant } from "@/lib/admin";
import { supabaseConnecte } from "@/lib/supabase/serveur";
import { FormInviter, LigneMembre } from "./Formulaires";

export const metadata: Metadata = { title: "Équipe" };

export default async function PageEquipe() {
  const moi = await exigerGerant();
  const db = await supabaseConnecte();
  const { data: equipe } = await db.from("equipe").select("user_id, nom, role, actif").order("actif", { ascending: false }).order("nom");

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/admin/parametres" className="text-sm text-cuivre-fonce underline-offset-2 hover:underline">
        ← Réglages
      </Link>
      <h1 className="mt-4 text-3xl">Équipe</h1>
      <p className="mt-2 text-anthracite/80">
        La salle valide les cartes, vend au comptoir et consulte le registre. Les gérants peuvent en plus annuler, prolonger, gérer
        l’équipe et les réglages.
      </p>

      <section className="mt-8 bg-white p-6">
        <h2 className="text-lg">Inviter quelqu’un</h2>
        <p className="mt-1 text-sm text-anthracite/70">La personne reçoit un e-mail pour choisir son mot de passe.</p>
        <FormInviter />
      </section>

      <section className="mt-6 bg-white">
        <h2 className="sr-only">Membres</h2>
        <ul>
          {(equipe ?? []).map((m) => (
            <LigneMembre key={m.user_id} membre={m} estMoi={m.user_id === moi.userId} />
          ))}
        </ul>
      </section>
      <p className="mt-4 text-sm text-anthracite/70">
        Quelqu’un quitte l’équipe ? Retirez-lui l’accès : son compte ne peut plus rien faire, et l’historique de ses actions est conservé.
      </p>
    </div>
  );
}
