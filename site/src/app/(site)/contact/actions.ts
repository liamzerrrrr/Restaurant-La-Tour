"use server";

import { z } from "zod";
import { envoyerEmail, emailDemandeContact } from "@/lib/email";
import { env } from "@/lib/env";

export type EtatContact = { ok?: boolean; erreur?: string; champs?: Record<string, string>; valeurs?: Record<string, string> };

const schema = z.object({
  type: z.enum(["message", "devis"]),
  nom: z.string().trim().min(2, "Indiquez votre nom.").max(80),
  email: z.string().trim().toLowerCase().email("Adresse e-mail invalide."),
  telephone: z.string().trim().max(30).optional().default(""),
  prestation: z.string().trim().max(60).optional().default(""),
  personnes: z.string().trim().max(10).optional().default(""),
  date: z.string().trim().max(10).optional().default(""),
  message: z.string().trim().min(5, "Écrivez quelques mots.").max(2000),
});

export async function envoyerDemande(_: EtatContact, form: FormData): Promise<EtatContact> {
  // Champ piège invisible : seuls les robots le remplissent.
  if (String(form.get("site") ?? "")) return { ok: true };

  const brut = Object.fromEntries(["type", "nom", "email", "telephone", "prestation", "personnes", "date", "message"].map((k) => [k, String(form.get(k) ?? "")]));
  const r = schema.safeParse(brut);
  if (!r.success) {
    const champs: Record<string, string> = {};
    for (const i of r.error.issues) champs[String(i.path[0])] ??= i.message;
    return { erreur: "Vérifiez les champs indiqués.", champs, valeurs: brut };
  }

  try {
    const { sujet, html } = emailDemandeContact(r.data);
    await envoyerEmail({ a: env.emailContact().map((email) => ({ email })), sujet, html, repondreA: r.data.email });
  } catch {
    return { erreur: "L’envoi n’a pas abouti. Réessayez ou appelez-nous.", valeurs: brut };
  }
  return { ok: true };
}
