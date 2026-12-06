"use server";

import { redirect } from "next/navigation";
import { supabaseConnecte } from "@/lib/supabase/serveur";

export type EtatMotDePasse = { erreur?: string };

export async function changerMotDePasse(_: EtatMotDePasse, form: FormData): Promise<EtatMotDePasse> {
  const mdp = String(form.get("mdp") ?? "");
  if (mdp.length < 10) return { erreur: "10 caractères au moins." };
  if (mdp !== form.get("mdp2")) return { erreur: "Les deux saisies ne correspondent pas." };

  const db = await supabaseConnecte();
  const { error } = await db.auth.updateUser({ password: mdp });
  if (error) {
    return { erreur: /weak|pwned|leaked/i.test(error.message) ? "Ce mot de passe est trop courant. Choisissez-en un autre." : "Enregistrement impossible. Réessayez." };
  }
  redirect("/admin/reservations");
}
