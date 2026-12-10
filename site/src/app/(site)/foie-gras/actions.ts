"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { supabaseService } from "@/lib/supabase/serveur";
import { envoyerEmailsCommande, type Commande } from "@/lib/foie-gras";

export type EtatCommande = { erreur?: string; champs?: Record<string, string> };

const CHAMPS = ["retrait", "nb_tradition", "nb_truffe", "nom", "telephone", "email", "message"] as const;

const schema = z
  .object({
    retrait: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choisissez un jour de retrait."),
    nb_tradition: z.coerce.number().int().min(0).max(10),
    nb_truffe: z.coerce.number().int().min(0).max(10),
    nom: z.string().trim().min(2, "Indiquez votre nom.").max(80),
    telephone: z
      .string()
      .trim()
      .regex(/^[+\d][\d\s.-]{7,20}$/, "Numéro de téléphone invalide."),
    email: z.string().trim().toLowerCase().email("Adresse e-mail invalide."),
    message: z.string().trim().max(400, "400 caractères au plus.").optional().default(""),
  })
  .refine((o) => o.nb_tradition + o.nb_truffe > 0, { message: "Choisissez au moins une ballotine.", path: ["quantites"] });

export async function commander(_: EtatCommande, form: FormData): Promise<EtatCommande> {
  if (String(form.get("site") ?? "")) redirect("/foie-gras"); // robot

  const r = schema.safeParse(Object.fromEntries(CHAMPS.map((k) => [k, String(form.get(k) ?? "")])));
  if (!r.success) {
    const champs: Record<string, string> = {};
    for (const i of r.error.issues) champs[String(i.path[0])] ??= i.message;
    return { erreur: champs.quantites ?? champs.retrait ?? "Vérifiez les champs indiqués.", champs };
  }
  const o = r.data;
  const { data, error } = await supabaseService().rpc("commander_foie_gras", {
    p_retrait: o.retrait,
    p_nb_tradition: o.nb_tradition,
    p_nb_truffe: o.nb_truffe,
    p_nom: o.nom,
    p_telephone: o.telephone,
    p_email: o.email,
    p_message: o.message || null,
  });
  if (error) return { erreur: error.code === "P0001" ? error.message : "La commande n’a pas abouti. Réessayez ou appelez-nous." };
  const commande = data as Commande;
  await envoyerEmailsCommande(commande);
  redirect(`/foie-gras/commande/${commande.jeton}?nouvelle=1`);
}
