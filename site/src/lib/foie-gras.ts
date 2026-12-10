import "server-only";
import { supabaseService } from "@/lib/supabase/serveur";
import { envoyerEmail, emailCommandeGerants, emailConfirmationCommande } from "@/lib/email";
import { env } from "@/lib/env";

export type Commande = {
  id: string;
  numero: number;
  jeton: string;
  retrait: string; // AAAA-MM-JJ
  nb_tradition: number;
  nb_truffe: number;
  total_euros: number;
  nom: string;
  telephone: string;
  email: string | null;
  message: string | null;
  statut: "confirmee" | "retiree" | "annulee";
  confirmation_le: string | null;
  created_at: string;
};

export type ReglagesCommandes = {
  ouvertes: boolean;
  retraitDu: string;
  retraitAu: string;
  delaiJours: number;
  prixTradition: number;
  prixTruffe: number;
  stockTradition: number | null;
  stockTruffe: number | null;
};

export const POIDS = "300 g";

/** Les deux foies gras, tels que Tony les présente (pièces de 300 g). Les prix viennent des réglages. */
export const FOIES_GRAS = {
  tradition: {
    nom: "Foie gras traditionnel",
    court: "traditionnel",
    texte: "Foie gras de canard du Sud-Ouest, préparé selon la recette traditionnelle. Le goût du produit, tout simplement.",
  },
  truffe: {
    nom: "Foie gras à la truffe",
    court: "à la truffe",
    texte: "Le même foie gras de canard du Sud-Ouest, travaillé avec de la truffe, pour une table de fête.",
  },
} as const;

export async function lireReglagesCommandes(): Promise<ReglagesCommandes> {
  const { data } = await supabaseService().from("reglages_commandes").select("*").single();
  return {
    ouvertes: data?.commandes_ouvertes ?? false,
    retraitDu: data?.retrait_du ?? "2026-12-12",
    retraitAu: data?.retrait_au ?? "2026-12-31",
    delaiJours: data?.delai_jours ?? 2,
    prixTradition: data?.prix_tradition ?? 38,
    prixTruffe: data?.prix_truffe ?? 42,
    stockTradition: data?.stock_tradition ?? null,
    stockTruffe: data?.stock_truffe ?? null,
  };
}

/** Jours de retrait proposés et pièces restantes (null = sans limite). */
export async function disponibilites(): Promise<{ jours: string[]; stock: { tradition: number | null; truffe: number | null } }> {
  const db = supabaseService();
  const [{ data: jours }, { data: stock }] = await Promise.all([db.rpc("jours_retrait"), db.rpc("stock_foie_gras").single()]);
  const s = stock as { tradition: number | null; truffe: number | null } | null;
  return { jours: ((jours ?? []) as string[]).map((j) => j.slice(0, 10)), stock: { tradition: s?.tradition ?? null, truffe: s?.truffe ?? null } };
}

export const lienCommande = (jeton: string) => `${env.siteUrl()}/foie-gras/commande/${jeton}`;

/** Récapitulatif au client et alerte aux gérants. N'échoue jamais la commande elle-même. */
export async function envoyerEmailsCommande(c: Commande) {
  if (c.confirmation_le) return;
  if (c.email) {
    try {
      const { sujet, html } = emailConfirmationCommande(c, lienCommande(c.jeton));
      await envoyerEmail({ a: [{ email: c.email, nom: c.nom }], sujet, html });
    } catch (e) {
      console.error("Confirmation de commande non envoyée", c.id, e);
    }
  }
  const gerants = env.emailGerants();
  if (gerants.length) {
    try {
      const { sujet, html } = emailCommandeGerants(c, `${env.siteUrl()}/admin/commandes`);
      await envoyerEmail({ a: gerants.map((email) => ({ email })), sujet, html, ...(c.email ? { repondreA: c.email } : {}) });
    } catch (e) {
      console.error("Alerte de commande aux gérants non envoyée", c.id, e);
    }
  }
  await supabaseService().rpc("marquer_commande_confirmee", { p_commande: c.id });
}
