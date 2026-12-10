"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { supabaseConnecte } from "@/lib/supabase/serveur";
import { exigerGerant, exigerMembre, messageErreur } from "@/lib/admin";

export async function changerStatutCommande(id: string, statut: "confirmee" | "retiree" | "annulee"): Promise<{ erreur?: string }> {
  await exigerMembre();
  if (!z.string().uuid().safeParse(id).success || !["confirmee", "retiree", "annulee"].includes(statut)) return { erreur: "Commande introuvable." };
  const db = await supabaseConnecte();
  const { error } = await db.rpc("changer_statut_commande", { p_commande: id, p_statut: statut });
  if (error) return { erreur: messageErreur(error) };
  revalidatePath("/admin/commandes");
  return {};
}

export type EtatReglagesCommandes = { erreur?: string; info?: string };

const stock = z.union([z.literal("").transform(() => null), z.coerce.number().int().min(0, "Stock : 0 au minimum.").max(2000)]);

export async function enregistrerReglagesCommandes(_: EtatReglagesCommandes, form: FormData): Promise<EtatReglagesCommandes> {
  await exigerGerant();
  const r = z
    .object({
      commandes_ouvertes: z.boolean(),
      retrait_du: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Indiquez la date du premier retrait."),
      retrait_au: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Indiquez la date du dernier retrait."),
      delai_jours: z.coerce.number().int().min(0).max(14),
      prix_tradition: z.coerce.number().int("Prix en euros entiers.").min(1).max(500),
      prix_truffe: z.coerce.number().int("Prix en euros entiers.").min(1).max(500),
      stock_tradition: stock,
      stock_truffe: stock,
    })
    .refine((o) => o.retrait_du <= o.retrait_au, { message: "Le premier jour de retrait doit précéder le dernier." })
    .safeParse({
      ...Object.fromEntries(["retrait_du", "retrait_au", "delai_jours", "prix_tradition", "prix_truffe", "stock_tradition", "stock_truffe"].map((k) => [k, String(form.get(k) ?? "").trim()])),
      commandes_ouvertes: form.get("commandes_ouvertes") === "on",
    });
  if (!r.success) return { erreur: r.error.issues[0].message };

  const db = await supabaseConnecte();
  const { error } = await db.from("reglages_commandes").update(r.data).eq("id", true);
  if (error) return { erreur: messageErreur(error) };
  revalidatePath("/admin/commandes");
  revalidatePath("/foie-gras");
  return { info: "Réglages enregistrés." };
}
