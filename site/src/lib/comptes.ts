import "server-only";
import { supabaseService } from "@/lib/supabase/serveur";
import { env } from "@/lib/env";

/**
 * Liens d'activation et de mot de passe, générés par le serveur et envoyés
 * par nos soins (Resend, aux couleurs de la maison). Le lien pointe vers
 * /auth/confirmer avec un jeton à usage unique que la route vérifie : aucun
 * modèle d'e-mail à configurer côté Supabase.
 */
export async function lienCompte(type: "invite" | "recovery" | "magiclink", email: string) {
  const { data, error } = await supabaseService().auth.admin.generateLink({ type, email });
  if (error || !data.properties?.hashed_token) throw error ?? new Error("Lien non généré");
  const url = new URL(`${env.siteUrl()}/auth/confirmer`);
  url.searchParams.set("token_hash", data.properties.hashed_token);
  url.searchParams.set("type", type);
  url.searchParams.set("suite", "/admin/mot-de-passe");
  return { lien: url.toString(), user: data.user };
}

/** Le compte existe-t-il, est-il dans l'équipe active, et quand a-t-il reçu son dernier lien ? */
export async function compteEquipe(email: string) {
  const db = supabaseService();
  const { data } = await db.auth.admin.listUsers({ perPage: 1000 });
  const user = data?.users.find((u) => u.email?.toLowerCase() === email);
  if (!user) return null;
  const { data: membre } = await db.from("equipe").select("actif").eq("user_id", user.id).maybeSingle();
  return { user, actif: Boolean(membre?.actif) };
}
