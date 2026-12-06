"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { supabaseConnecte, supabaseService } from "@/lib/supabase/serveur";
import { exigerGerant, exigerMembre, messageErreur } from "@/lib/admin";
import { COLONNES_BON, envoyerBonA, type LigneBon } from "@/lib/emission";
import { eurosVersCentimes } from "@/lib/montant";
import { lienCompte } from "@/lib/comptes";
import { envoyerEmail, emailInvitation } from "@/lib/email";
import type { Fiche } from "@/lib/fiche";

export type Resultat<T = undefined> = { ok: true; donnees: T } | { ok: false; erreur: string };

const id = z.string().uuid();
const email = z.string().trim().toLowerCase().email();

// ---------------------------------------------------------------------------
//  En salle
// ---------------------------------------------------------------------------

export async function chercherBon(saisie: string): Promise<Resultat<Fiche | null>> {
  await exigerMembre();
  const texte = saisie.trim().slice(0, 40);
  if (texte.length < 4) return { ok: false, erreur: "Saisissez le code inscrit sur la carte." };

  const db = await supabaseConnecte();
  const { data, error } = await db.rpc("consulter_bon", { p_saisie: texte });
  if (error) return { ok: false, erreur: messageErreur(error) };
  return { ok: true, donnees: (data as Fiche | null) ?? null };
}

export async function encaisserBon(idBon: string): Promise<Resultat<Fiche>> {
  await exigerMembre();
  if (!id.safeParse(idBon).success) return { ok: false, erreur: "Bon introuvable." };

  const db = await supabaseConnecte();
  const { data, error } = await db.rpc("utiliser_bon", { p_bon: idBon });
  if (error) return { ok: false, erreur: messageErreur(error) };
  revalidatePath("/admin/registre");
  return { ok: true, donnees: data as Fiche };
}

// ---------------------------------------------------------------------------
//  Fiche d'un bon
// ---------------------------------------------------------------------------

export type EtatAction = { erreur?: string; info?: string };

export async function renvoyerBon(_: EtatAction, form: FormData): Promise<EtatAction> {
  await exigerMembre();
  const idBon = id.safeParse(form.get("id"));
  const adresse = email.safeParse(form.get("email"));
  if (!idBon.success) return { erreur: "Bon introuvable." };
  if (!adresse.success) return { erreur: "Adresse e-mail invalide." };

  const db = await supabaseConnecte();
  const { data: bon, error } = await db.from("cartes_cadeaux").select(COLONNES_BON).eq("id", idBon.data).single();
  if (error || !bon) return { erreur: "Bon introuvable." };

  // La base vérifie que le bon est actif et garde la trace de la demande.
  const trace = await db.rpc("noter_renvoi", { p_bon: idBon.data, p_email: adresse.data });
  if (trace.error) return { erreur: messageErreur(trace.error) };

  try {
    const b = bon as LigneBon;
    const nom = adresse.data === b.beneficiaire_email ? b.beneficiaire_nom : adresse.data === b.acheteur_email ? b.acheteur_nom : null;
    await envoyerBonA(b, adresse.data, nom);
  } catch {
    return { erreur: "L’envoi a échoué. Réessayez dans un instant ou téléchargez le PDF." };
  }
  revalidatePath(`/admin/bons/${idBon.data}`);
  return { info: `Carte renvoyée à ${adresse.data}.` };
}

export async function annulerBon(_: EtatAction, form: FormData): Promise<EtatAction> {
  await exigerGerant();
  const idBon = id.safeParse(form.get("id"));
  const motif = String(form.get("motif") ?? "").trim().slice(0, 200);
  if (!idBon.success) return { erreur: "Bon introuvable." };
  if (!motif) return { erreur: "Indiquez le motif de l’annulation." };

  const db = await supabaseConnecte();
  const { error } = await db.rpc("annuler_bon", { p_bon: idBon.data, p_motif: motif });
  if (error) return { erreur: messageErreur(error) };
  revalidatePath(`/admin/bons/${idBon.data}`);
  revalidatePath("/admin/registre");
  return { info: "Bon annulé. Pensez à rembourser le client depuis Stripe si besoin." };
}

export async function prolongerBon(_: EtatAction, form: FormData): Promise<EtatAction> {
  await exigerGerant();
  const idBon = id.safeParse(form.get("id"));
  const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).safeParse(form.get("date"));
  if (!idBon.success) return { erreur: "Bon introuvable." };
  if (!date.success) return { erreur: "Choisissez une date." };

  const db = await supabaseConnecte();
  const { error } = await db.rpc("prolonger_bon", { p_bon: idBon.data, p_nouvelle_date: date.data });
  if (error) return { erreur: messageErreur(error) };
  revalidatePath(`/admin/bons/${idBon.data}`);
  revalidatePath("/admin/registre");
  return { info: "Date de validité modifiée." };
}

// ---------------------------------------------------------------------------
//  Vente au comptoir et reprise des bons papier
// ---------------------------------------------------------------------------

const schemaSurPlace = z.object({
  montant: z.string().transform((v, ctx) => {
    const c = eurosVersCentimes(v);
    if (c === null || c < 100 || c > 200000) {
      ctx.addIssue({ code: "custom", message: "Montant invalide (de 1 € à 2 000 €)." });
      return z.NEVER;
    }
    return c;
  }),
  beneficiaireNom: z.string().trim().max(80),
  acheteurNom: z.string().trim().max(80),
  acheteurEmail: z.union([z.literal(""), email]),
  message: z.string().trim().max(200),
  referencePapier: z.string().trim().max(40),
  expireLe: z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]),
  envoyer: z.boolean(),
});

export type EtatSurPlace = { erreur?: string; champs?: Record<string, string> };

export async function creerBonSurPlace(_: EtatSurPlace, form: FormData): Promise<EtatSurPlace> {
  await exigerMembre();
  const r = schemaSurPlace.safeParse({
    montant: String(form.get("montant") ?? ""),
    beneficiaireNom: String(form.get("beneficiaireNom") ?? ""),
    acheteurNom: String(form.get("acheteurNom") ?? ""),
    acheteurEmail: String(form.get("acheteurEmail") ?? ""),
    message: String(form.get("message") ?? ""),
    referencePapier: String(form.get("referencePapier") ?? ""),
    expireLe: String(form.get("expireLe") ?? ""),
    envoyer: form.get("envoyer") === "on",
  });
  if (!r.success) {
    const champs: Record<string, string> = {};
    for (const i of r.error.issues) champs[String(i.path[0])] ??= i.path[0] === "acheteurEmail" ? "Adresse e-mail invalide." : i.message;
    return { erreur: "Vérifiez les champs indiqués.", champs };
  }
  const o = r.data;
  if (o.envoyer && !o.acheteurEmail) return { erreur: "Indiquez l’e-mail où envoyer la carte.", champs: { acheteurEmail: "Obligatoire pour l’envoi." } };

  const db = await supabaseConnecte();
  const { data, error } = await db.rpc("creer_bon_sur_place", {
    p_montant_centimes: o.montant,
    p_beneficiaire_nom: o.beneficiaireNom || null,
    p_acheteur_nom: o.acheteurNom || null,
    p_acheteur_email: o.acheteurEmail || null,
    p_message: o.message || null,
    p_reference_papier: o.referencePapier || null,
    p_expire_le: o.expireLe || null,
  });
  if (error) return { erreur: messageErreur(error) };
  const bon = data as LigneBon;

  let envoi = "";
  if (o.envoyer && o.acheteurEmail) {
    try {
      await envoyerBonA(bon, o.acheteurEmail, o.acheteurNom || null);
      await supabaseService().rpc("marquer_email", { p_bon: bon.id, p_type: "remise" });
      envoi = "?envoye=1";
    } catch {
      envoi = "?envoye=0";
    }
  }
  revalidatePath("/admin/registre");
  redirect(`/admin/bons/${bon.id}${envoi}`);
}

// ---------------------------------------------------------------------------
//  Gérants : équipe et réglages
// ---------------------------------------------------------------------------

export async function inviterMembre(_: EtatAction, form: FormData): Promise<EtatAction> {
  const gerant = await exigerGerant();
  const r = z
    .object({
      email,
      nom: z.string().trim().min(2, "Indiquez un prénom.").max(60),
      role: z.enum(["gerant", "salle"]),
    })
    .safeParse({ email: form.get("email"), nom: form.get("nom"), role: form.get("role") });
  if (!r.success) return { erreur: r.error.issues[0].path[0] === "email" ? "Adresse e-mail invalide." : r.error.issues[0].message };

  // Création du compte (clé service), puis lien d'activation envoyé par nos
  // soins. L'ajout dans l'équipe passe par la session du gérant, donc par les
  // règles de la base.
  let userId: string;
  let nouveau = true;
  try {
    let l = await lienCompte("invite", r.data.email).catch(() => null);
    if (!l) {
      // Le compte existe déjà (ancien membre) : simple lien de connexion.
      nouveau = false;
      l = await lienCompte("recovery", r.data.email);
    }
    userId = l.user.id;
    const { sujet, html } = emailInvitation(r.data.nom, gerant.nom, l.lien);
    await envoyerEmail({ a: [{ email: r.data.email, nom: r.data.nom }], sujet, html });
  } catch {
    return { erreur: "L’invitation n’a pas pu partir. Vérifiez l’adresse et réessayez." };
  }

  const db = await supabaseConnecte();
  const { error } = await db.from("equipe").upsert({ user_id: userId, nom: r.data.nom, role: r.data.role, actif: true });
  if (error) return { erreur: messageErreur(error) };
  revalidatePath("/admin/equipe");
  return { info: nouveau ? `Invitation envoyée à ${r.data.email}.` : `${r.data.nom} a de nouveau accès : un lien de connexion vient de partir.` };
}

export async function modifierMembre(_: EtatAction, form: FormData): Promise<EtatAction> {
  await exigerGerant();
  const r = z
    .object({ userId: id, role: z.enum(["gerant", "salle"]), actif: z.enum(["oui", "non"]) })
    .safeParse({ userId: form.get("userId"), role: form.get("role"), actif: form.get("actif") });
  if (!r.success) return { erreur: "Modification invalide." };

  const db = await supabaseConnecte();
  const { error } = await db.from("equipe").update({ role: r.data.role, actif: r.data.actif === "oui" }).eq("user_id", r.data.userId);
  if (error) return { erreur: messageErreur(error) };
  revalidatePath("/admin/equipe");
  return { info: "Enregistré." };
}

export async function enregistrerReglages(_: EtatAction, form: FormData): Promise<EtatAction> {
  await exigerGerant();
  const raccourcis = [0, 1, 2, 3]
    .map((i) => ({ libelle: String(form.get(`libelle${i}`) ?? "").trim().slice(0, 40), euros: eurosVersCentimes(String(form.get(`euros${i}`) ?? "")) }))
    .filter((x) => x.libelle && x.euros !== null)
    .map((x) => ({ libelle: x.libelle, euros: (x.euros as number) / 100 }));

  const r = z
    .object({
      min: z.coerce.number().int().min(5, "Minimum : 5 € au moins."),
      max: z.coerce.number().int().max(2000, "Maximum : 2 000 € au plus."),
      duree: z.coerce.number().int().min(1).max(60, "Validité : de 1 à 60 mois."),
    })
    .refine((o) => o.min < o.max, "Le minimum doit être inférieur au maximum.")
    .safeParse({ min: form.get("min"), max: form.get("max"), duree: form.get("duree") });
  if (!r.success) return { erreur: r.error.issues[0].message };
  if (raccourcis.some((x) => x.euros < r.data.min || x.euros > r.data.max)) {
    return { erreur: "Chaque raccourci doit être compris entre le minimum et le maximum." };
  }

  const db = await supabaseConnecte();
  const { error } = await db
    .from("reglages")
    .update({
      montant_min_euros: r.data.min,
      montant_max_euros: r.data.max,
      duree_validite_mois: r.data.duree,
      raccourcis,
      ventes_ouvertes: form.get("ventesOuvertes") === "on",
    })
    .eq("id", true);
  if (error) return { erreur: messageErreur(error) };
  revalidatePath("/offrir");
  revalidatePath("/admin/reglages");
  return { info: "Réglages enregistrés. La page de vente est à jour." };
}
