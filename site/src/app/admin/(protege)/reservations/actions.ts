"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { supabaseConnecte } from "@/lib/supabase/serveur";
import { exigerGerant, exigerMembre, messageErreur } from "@/lib/admin";
import { envoyerConfirmation, type Reservation } from "@/lib/resa";

export type EtatResa = { erreur?: string; info?: string; complet?: number; valeurs?: Record<string, string> };

const schemaTel = z.object({
  jour: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  heure: z.string().regex(/^\d{2}:\d{2}$/, "Indiquez l’heure."),
  couverts: z.coerce.number().int().min(1, "Au moins 1 personne.").max(60),
  nom: z.string().trim().min(2, "Indiquez le nom.").max(80),
  telephone: z.string().trim().min(6, "Indiquez le téléphone.").max(30),
  email: z.union([z.literal(""), z.string().trim().toLowerCase().email("E-mail invalide.")]),
  message: z.string().trim().max(400),
  salle: z.union([z.literal(""), z.string().regex(/^[a-z0-9-]{2,30}$/)]),
  forcer: z.boolean(),
});

export async function ajouterResa(_: EtatResa, form: FormData): Promise<EtatResa> {
  await exigerMembre();
  const r = schemaTel.safeParse({
    ...Object.fromEntries(["jour", "heure", "couverts", "nom", "telephone", "email", "message", "salle"].map((k) => [k, String(form.get(k) ?? "")])),
    forcer: form.get("forcer") === "1",
  });
  const valeurs = Object.fromEntries(["heure", "couverts", "nom", "telephone", "email", "message", "salle"].map((k) => [k, String(form.get(k) ?? "")]));
  if (!r.success) return { erreur: r.error.issues[0].message, valeurs };
  const o = r.data;

  const db = await supabaseConnecte();
  const { data, error } = await db.rpc("creer_resa_equipe", {
    p_jour: o.jour,
    p_heure: o.heure,
    p_couverts: o.couverts,
    p_nom: o.nom,
    p_telephone: o.telephone,
    p_email: o.email || null,
    p_message: o.message || null,
    p_forcer: o.forcer,
    p_salle: o.salle || null,
  });
  if (error) {
    const complet = error.message.match(/^COMPLET:(\d+)/);
    if (complet) return { complet: Number(complet[1]), erreur: `Le service compte déjà ${complet[1]} couverts : c’est au-delà de la capacité réglée.`, valeurs };
    if (/^SANS_TABLE:/.test(error.message))
      return {
        complet: Number(error.message.split(":")[1]),
        erreur: `Plus de table libre (même en collant des tables) pour ${o.couverts} personnes${o.salle ? " dans cet espace" : ""}. Vous pouvez l’enregistrer et la placer à la main.`,
        valeurs,
      };
    return { erreur: messageErreur(error), valeurs };
  }
  // Le client reçoit lui aussi la confirmation et le lien de gestion, s'il a laissé son e-mail.
  await envoyerConfirmation(data as Reservation);
  revalidatePath("/admin/reservations");
  return { info: `${o.nom}, ${o.couverts} pers. à ${o.heure.replace(":", " h ")} : enregistré.` };
}

export async function changerStatut(id: string, statut: "confirmee" | "annulee" | "venue" | "absente"): Promise<{ erreur?: string }> {
  await exigerMembre();
  if (!z.string().uuid().safeParse(id).success) return { erreur: "Réservation introuvable." };
  const db = await supabaseConnecte();
  const { error } = await db.rpc("changer_statut_resa", { p_resa: id, p_statut: statut });
  if (error) return { erreur: messageErreur(error) };
  revalidatePath("/admin/reservations");
  return {};
}

/** Placement à la main. tables = null : attribution automatique ; [] : « à placer ». */
export async function placerResa(id: string, tables: string[] | null): Promise<{ erreur?: string }> {
  await exigerMembre();
  if (!z.string().uuid().safeParse(id).success || (tables && !z.array(z.string().uuid()).max(12).safeParse(tables).success)) return { erreur: "Réservation introuvable." };
  const db = await supabaseConnecte();
  const { error } = await db.rpc("placer_resa", { p_resa: id, p_tables: tables });
  if (error) return { erreur: messageErreur(error) };
  revalidatePath("/admin/reservations");
  return {};
}

// ---------------------------------------------------------------------------
//  Réglages (gérants)
// ---------------------------------------------------------------------------

export async function enregistrerReglagesResa(_: EtatResa, form: FormData): Promise<EtatResa> {
  await exigerGerant();
  const r = z
    .object({
      capacite_service: z.coerce.number().int().min(1).max(300),
      capacite_quart: z.coerce.number().int().min(1).max(300),
      max_couverts_en_ligne: z.coerce.number().int().min(1).max(30),
      delai_min_minutes: z.coerce.number().int().min(0).max(2880),
      horizon_jours: z.coerce.number().int().min(7).max(365),
      lien_avis_google: z.union([z.literal(""), z.string().trim().url().startsWith("https://", "Le lien doit commencer par https://")]),
    })
    .safeParse(Object.fromEntries(["capacite_service", "capacite_quart", "max_couverts_en_ligne", "delai_min_minutes", "horizon_jours", "lien_avis_google"].map((k) => [k, form.get(k)])));
  if (!r.success) return { erreur: r.error.issues[0].message };

  const db = await supabaseConnecte();
  const { error } = await db
    .from("reglages_resa")
    .update({ ...r.data, lien_avis_google: r.data.lien_avis_google || null, ouvert_en_ligne: form.get("ouvert_en_ligne") === "on" })
    .eq("id", true);
  if (error) return { erreur: messageErreur(error) };

  // Horaires de la semaine
  for (const jour of [1, 2, 3, 4, 5, 6, 7]) {
    for (const service of ["midi", "soir"] as const) {
      const debut = String(form.get(`${jour}-${service}-debut`) ?? "");
      const fin = String(form.get(`${jour}-${service}-fin`) ?? "");
      if (!/^\d{2}:\d{2}$/.test(debut) || !/^\d{2}:\d{2}$/.test(fin)) continue;
      if (fin < debut) return { erreur: "Une heure de dernière arrivée est avant la première." };
      const { error: e } = await db
        .from("horaires_resa")
        .update({ ouvert: form.get(`${jour}-${service}-ouvert`) === "on", premiere_arrivee: debut, derniere_arrivee: fin })
        .eq("jour_semaine", jour)
        .eq("service", service);
      if (e) return { erreur: messageErreur(e) };
    }
  }
  revalidatePath("/admin/reservations/reglages");
  revalidatePath("/reserver");
  return { info: "Réglages enregistrés : la réservation en ligne en tient compte tout de suite." };
}

export async function ajouterFermeture(_: EtatResa, form: FormData): Promise<EtatResa> {
  await exigerGerant();
  const r = z
    .object({
      du: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Indiquez la date de début."),
      au: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Indiquez la date de fin."),
      service: z.enum(["", "midi", "soir"]),
      motif: z.string().trim().max(120),
    })
    .safeParse({ du: form.get("du"), au: form.get("au") || form.get("du"), service: form.get("service") ?? "", motif: form.get("motif") ?? "" });
  if (!r.success) return { erreur: r.error.issues[0].message };
  if (r.data.au < r.data.du) return { erreur: "La fin est avant le début." };

  const db = await supabaseConnecte();
  const { error } = await db.from("fermetures").insert({ du: r.data.du, au: r.data.au, service: r.data.service || null, motif: r.data.motif || null });
  if (error) return { erreur: messageErreur(error) };
  revalidatePath("/admin/reservations/reglages");
  return { info: "Fermeture ajoutée : ces créneaux ne sont plus proposés en ligne." };
}

export async function supprimerFermeture(id: string): Promise<void> {
  await exigerGerant();
  if (!z.string().uuid().safeParse(id).success) return;
  const db = await supabaseConnecte();
  await db.from("fermetures").delete().eq("id", id);
  revalidatePath("/admin/reservations/reglages");
}
