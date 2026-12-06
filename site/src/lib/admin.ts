import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { supabaseConnecte } from "@/lib/supabase/serveur";

export type Membre = { userId: string; email: string | null; nom: string; role: "gerant" | "salle" };

/**
 * La personne connectée, si elle fait partie de l'équipe active. Mis en cache
 * pour la durée d'une requête : la mise en page et la page le partagent.
 */
export const membreConnecte = cache(async (): Promise<Membre | null> => {
  const db = await supabaseConnecte();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) return null;

  const { data } = await db.from("equipe").select("nom, role, actif").eq("user_id", user.id).maybeSingle();
  if (!data?.actif) return null;
  return { userId: user.id, email: user.email ?? null, nom: data.nom, role: data.role };
});

/** Pour les pages et actions : renvoie vers la connexion si besoin. */
export async function exigerMembre(): Promise<Membre> {
  const m = await membreConnecte();
  if (!m) redirect("/admin/connexion");
  return m;
}

export async function exigerGerant(): Promise<Membre> {
  const m = await exigerMembre();
  if (m.role !== "gerant") redirect("/admin/reservations");
  return m;
}

/** Évite qu'un lien « suite » piégé renvoie hors du back-office. */
export function cheminSur(suite: string | null | undefined): string {
  return suite && suite.startsWith("/admin/") && !suite.startsWith("//") ? suite : "/admin/reservations";
}

/** Les erreurs levées par la base sont déjà rédigées pour la salle. */
export function messageErreur(e: { message?: string } | null | undefined, defaut = "Une erreur est survenue. Réessayez."): string {
  const m = e?.message?.trim();
  if (!m) return defaut;
  if (/permission denied|JWT|not authorized/i.test(m)) return "Votre session a expiré. Reconnectez-vous.";
  return m;
}
