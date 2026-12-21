"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { supabaseService } from "@/lib/supabase/serveur";
import { envoyerConfirmation, lireReglagesResa, type Reservation } from "@/lib/resa";
import { ajouterJours, aujourdhuiParis } from "@/lib/dates";

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const heure = z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/);

export type Jour = { jour: string; disponible: boolean };
export type Creneau = { heure: string; service: "midi" | "soir"; disponible: boolean };
export type Espace = { id: string; nom: string; disponible: boolean };

/** Disponibilités d'un mois, pour griser le calendrier. */
export async function chargerMois(mois: string, couverts: number): Promise<Jour[]> {
  if (!/^\d{4}-\d{2}$/.test(mois) || !Number.isInteger(couverts) || couverts < 1 || couverts > 30) return [];
  const [a, m] = mois.split("-").map(Number);
  const du = `${mois}-01`;
  const au = ajouterJours(m === 12 ? `${a + 1}-01-01` : `${a}-${String(m + 1).padStart(2, "0")}-01`, -1);
  const { data } = await supabaseService().rpc("jours_disponibles", { p_du: du, p_au: au, p_couverts: couverts });
  return (data ?? []) as Jour[];
}

/** Disponibilités d'une période (bandeau des prochains jours). */
export async function chargerPeriode(du: string, nbJours: number, couverts: number): Promise<Jour[]> {
  if (!date.safeParse(du).success || nbJours < 1 || nbJours > 62 || !Number.isInteger(couverts) || couverts < 1 || couverts > 30) return [];
  const { data } = await supabaseService().rpc("jours_disponibles", { p_du: du, p_au: ajouterJours(du, nbJours - 1), p_couverts: couverts });
  return (data ?? []) as Jour[];
}

export async function chargerCreneaux(jour: string, couverts: number, exclureJeton?: string, salle?: string): Promise<Creneau[]> {
  if (!date.safeParse(jour).success || couverts < 1 || couverts > 30) return [];
  if (salle && !/^[a-z0-9-]{2,30}$/.test(salle)) return [];
  const db = supabaseService();
  let exclure: string | null = null;
  if (exclureJeton) {
    const { data } = await db.rpc("reservation_par_jeton", { p_jeton: exclureJeton });
    exclure = (data as Reservation | null)?.id ?? null;
  }
  const { data } = await db.rpc("creneaux_du_jour", { p_jour: jour, p_couverts: couverts, p_exclure: exclure, p_salle: salle || null });
  return ((data ?? []) as { heure: string; service: "midi" | "soir"; disponible: boolean }[]).map((c) => ({ ...c, heure: c.heure.slice(0, 5) }));
}

/** Espaces (salle, véranda, terrasse, bar) proposés pour un service, avec ceux qui sont complets. */
export async function chargerEspaces(jour: string, service: "midi" | "soir", couverts: number, exclureJeton?: string): Promise<Espace[]> {
  if (!date.safeParse(jour).success || (service !== "midi" && service !== "soir") || couverts < 1 || couverts > 30) return [];
  const db = supabaseService();
  let exclure: string | null = null;
  if (exclureJeton) {
    const { data } = await db.rpc("reservation_par_jeton", { p_jeton: exclureJeton });
    exclure = (data as Reservation | null)?.id ?? null;
  }
  const { data } = await db.rpc("salles_disponibles", { p_jour: jour, p_service: service, p_couverts: couverts, p_exclure: exclure });
  return (data ?? []) as Espace[];
}

export type EtatReservation = { erreur?: string; champs?: Record<string, string> };

const schema = z.object({
  jour: date,
  heure,
  couverts: z.coerce.number().int().min(1).max(30),
  nom: z.string().trim().min(2, "Indiquez votre nom.").max(80),
  telephone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s.-]{7,20}$/, "Numéro de téléphone invalide."),
  email: z.string().trim().toLowerCase().email("Adresse e-mail invalide."),
  message: z.string().trim().max(400, "400 caractères au plus.").optional().default(""),
  salle: z.union([z.literal(""), z.string().regex(/^[a-z0-9-]{2,30}$/)]).optional().default(""),
});

// Modification par le lien : seuls la date, l'heure et le nombre changent.
const schemaModification = z.object({ jour: date, heure, couverts: z.coerce.number().int().min(1).max(30), jeton: z.string().min(16).max(64) });

export async function envoyerReservation(_: EtatReservation, form: FormData): Promise<EtatReservation> {
  if (String(form.get("site") ?? "")) redirect("/reserver"); // robot

  if (form.get("jeton")) {
    const m = schemaModification.safeParse(Object.fromEntries(["jour", "heure", "couverts", "jeton"].map((k) => [k, String(form.get(k) ?? "")])));
    if (!m.success) return { erreur: "Choisissez une date et une heure." };
    const reglages = await lireReglagesResa();
    if (m.data.couverts > reglages.maxCouverts) return { erreur: `Au-delà de ${reglages.maxCouverts} personnes, appelez-nous.` };
    const { data, error } = await supabaseService().rpc("modifier_par_jeton", {
      p_jeton: m.data.jeton,
      p_jour: m.data.jour,
      p_heure: m.data.heure,
      p_couverts: m.data.couverts,
    });
    if (error) return { erreur: error.message };
    await envoyerConfirmation(data as Reservation, true);
    redirect(`/reservation/${m.data.jeton}?modifiee=1`);
  }

  const r = schema.safeParse(Object.fromEntries(["jour", "heure", "couverts", "nom", "telephone", "email", "message", "salle"].map((k) => [k, String(form.get(k) ?? "")])));
  if (!r.success) {
    const champs: Record<string, string> = {};
    for (const i of r.error.issues) champs[String(i.path[0])] ??= i.message;
    return { erreur: champs.jour || champs.heure ? "Choisissez une date et une heure." : "Vérifiez les champs indiqués.", champs };
  }
  const o = r.data;
  const reglages = await lireReglagesResa();
  if (o.couverts > reglages.maxCouverts) return { erreur: `Au-delà de ${reglages.maxCouverts} personnes, appelez-nous pour réserver.` };
  if (o.jour < aujourdhuiParis()) return { erreur: "Cette date est passée." };

  const db = supabaseService();
  const { data, error } = await db.rpc("reserver_en_ligne", {
    p_jour: o.jour,
    p_heure: o.heure,
    p_couverts: o.couverts,
    p_nom: o.nom,
    p_telephone: o.telephone,
    p_email: o.email,
    p_message: o.message || null,
    p_salle: o.salle || null,
  });
  if (error) return { erreur: error.message };
  const resa = data as Reservation;
  if (!resa.confirmation_le) await envoyerConfirmation(resa);
  redirect(`/reservation/${resa.jeton}?nouvelle=1`);
}

export async function annulerReservation(jeton: string): Promise<{ erreur?: string }> {
  if (!/^[A-Za-z0-9_=-]{16,64}$/.test(jeton)) return { erreur: "Réservation introuvable." };
  const { error } = await supabaseService().rpc("annuler_par_jeton", { p_jeton: jeton });
  if (error) return { erreur: error.message };
  redirect(`/reservation/${jeton}?annulee=1`);
}
