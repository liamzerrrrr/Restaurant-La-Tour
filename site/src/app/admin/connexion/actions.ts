"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { supabaseConnecte } from "@/lib/supabase/serveur";
import { cheminSur } from "@/lib/admin";
import { compteEquipe, lienCompte } from "@/lib/comptes";
import { envoyerEmail, emailMotDePasse } from "@/lib/email";

export type EtatConnexion = { erreur?: string; info?: string; email?: string };

const identifiants = z.object({
  email: z.string().trim().toLowerCase().email(),
  motDePasse: z.string().min(1),
});

export async function seConnecter(_: EtatConnexion, form: FormData): Promise<EtatConnexion> {
  const r = identifiants.safeParse({ email: form.get("email"), motDePasse: form.get("motDePasse") });
  const email = String(form.get("email") ?? "");
  if (!r.success) return { erreur: "Indiquez votre e-mail et votre mot de passe.", email };

  const db = await supabaseConnecte();
  const { error } = await db.auth.signInWithPassword({ email: r.data.email, password: r.data.motDePasse });
  if (error) {
    return {
      erreur: /rate|too many/i.test(error.message)
        ? "Trop de tentatives. Patientez quelques minutes."
        : "E-mail ou mot de passe incorrect.",
      email,
    };
  }
  redirect(cheminSur(form.get("suite")?.toString()));
}

export async function motDePasseOublie(_: EtatConnexion, form: FormData): Promise<EtatConnexion> {
  const email = z.string().trim().toLowerCase().email().safeParse(form.get("email"));
  if (!email.success) return { erreur: "Indiquez d’abord votre adresse e-mail." };

  try {
    const compte = await compteEquipe(email.data);
    const recent = compte?.user.recovery_sent_at && Date.now() - Date.parse(compte.user.recovery_sent_at) < 60_000;
    if (compte?.actif && !recent) {
      const { lien } = await lienCompte("recovery", email.data);
      const { sujet, html } = emailMotDePasse(lien);
      await envoyerEmail({ a: [{ email: email.data }], sujet, html });
    }
  } catch {
    // Silence volontaire : la réponse ne doit rien révéler.
  }
  // Même réponse que l'adresse existe ou non : on ne révèle pas qui a un compte.
  return { info: "Si cette adresse a un compte, un lien pour choisir un nouveau mot de passe vient de partir.", email: email.data };
}

export async function seDeconnecter() {
  const db = await supabaseConnecte();
  await db.auth.signOut();
  redirect("/admin/connexion");
}
