import "server-only";
import type Stripe from "stripe";
import { supabaseService } from "@/lib/supabase/serveur";
import { genererPdfBon } from "@/lib/pdf-bon";
import { envoyerEmail, emailConfirmationAchat, emailRemise, emailVenteGerants, type InfosBon } from "@/lib/email";
import { aujourdhuiParis } from "@/lib/dates";
import { env } from "@/lib/env";

/** Ligne de la table cartes_cadeaux, telle que la rend la base. */
export type LigneBon = {
  id: string;
  code: string;
  montant_centimes: number;
  acheteur_nom: string | null;
  acheteur_email: string | null;
  beneficiaire_nom: string | null;
  beneficiaire_email: string | null;
  message: string | null;
  envoyer_a: "acheteur" | "beneficiaire";
  date_envoi: string | null;
  expire_le: string;
  envoye_le: string | null;
  confirmation_le: string | null;
  notif_gerants_le: string | null;
};

const infos = (b: LigneBon): InfosBon => ({
  code: b.code,
  montantCentimes: b.montant_centimes,
  beneficiaireNom: b.beneficiaire_nom,
  acheteurNom: b.acheteur_nom,
  expireLe: b.expire_le,
  dateEnvoi: b.date_envoi,
});

export async function pdfDuBon(b: LigneBon) {
  const base = env.siteUrl();
  return genererPdfBon({
    code: b.code,
    montantCentimes: b.montant_centimes,
    beneficiaireNom: b.beneficiaire_nom,
    acheteurNom: b.acheteur_nom,
    message: b.message,
    expireLe: b.expire_le,
    urlValidation: `${base}/admin/valider?code=${encodeURIComponent(b.code)}`,
    urlConditions: `${base}/conditions-cartes-cadeaux`,
  });
}

const nomFichier = (b: LigneBon) => `carte-cadeau-la-tour-${b.code}.pdf`;

/**
 * Paiement confirmé par Stripe : crée le bon (une seule fois, même si Stripe
 * renvoie l'événement) puis envoie ce qui n'est pas encore parti. Chaque
 * e-mail n'est noté envoyé qu'après réussite ; un échec sera rejoué par
 * Stripe, qui renvoie l'événement tant que la réponse n'est pas 200.
 */
export async function traiterSessionPayee(session: Stripe.Checkout.Session): Promise<LigneBon> {
  if (session.payment_status !== "paid") {
    throw new Error(`Session ${session.id} non payée (${session.payment_status}).`);
  }
  const m = session.metadata ?? {};
  const db = supabaseService();

  const { data, error } = await db.rpc("emettre_bon_en_ligne", {
    p_stripe_session_id: session.id,
    p_stripe_payment_intent: typeof session.payment_intent === "string" ? session.payment_intent : (session.payment_intent?.id ?? null),
    p_montant_centimes: session.amount_total,
    p_acheteur_nom: m.acheteur_nom ?? session.customer_details?.name ?? null,
    p_acheteur_email: session.customer_details?.email ?? session.customer_email ?? null,
    p_beneficiaire_nom: m.beneficiaire_nom || null,
    p_beneficiaire_email: m.beneficiaire_email || null,
    p_message: m.message || null,
    p_envoyer_a: m.envoyer_a === "beneficiaire" ? "beneficiaire" : "acheteur",
    p_date_envoi: m.date_envoi || null,
  });
  if (error) throw new Error(`Émission du bon impossible : ${error.message}`);
  const bon = data as LigneBon;

  await envoyerCeQuiReste(bon);
  return bon;
}

export async function envoyerCeQuiReste(bon: LigneBon) {
  const db = supabaseService();
  const marquer = async (type: "remise" | "confirmation" | "gerants") => {
    const { error } = await db.rpc("marquer_email", { p_bon: bon.id, p_type: type });
    if (error) throw new Error(`Suivi d'envoi impossible : ${error.message}`);
  };

  let pdf: Uint8Array | null = null;
  const lePdf = async () => (pdf ??= await pdfDuBon(bon));

  // 1. Le bon lui-même, à son détenteur.
  const aRemettre =
    !bon.envoye_le &&
    (bon.envoyer_a === "acheteur" || (bon.date_envoi !== null && bon.date_envoi <= aujourdhuiParis()));
  if (aRemettre) {
    const pour = bon.envoyer_a;
    const email = pour === "beneficiaire" ? bon.beneficiaire_email : bon.acheteur_email;
    const nom = pour === "beneficiaire" ? bon.beneficiaire_nom : bon.acheteur_nom;
    if (email) {
      const { sujet, html } = emailRemise(infos(bon), pour);
      await envoyerEmail({
        a: [{ email, nom }],
        sujet,
        html,
        repondreA: pour === "beneficiaire" ? (bon.acheteur_email ?? undefined) : undefined,
        piecesJointes: [{ nom: nomFichier(bon), contenu: await lePdf() }],
      });
      await marquer("remise");
    }
  }

  // 2. Envoi programmé : l'acheteur reçoit une confirmation et une copie.
  if (bon.envoyer_a === "beneficiaire" && !bon.confirmation_le && bon.acheteur_email) {
    const { sujet, html } = emailConfirmationAchat(infos(bon));
    await envoyerEmail({
      a: [{ email: bon.acheteur_email, nom: bon.acheteur_nom }],
      sujet,
      html,
      piecesJointes: [{ nom: nomFichier(bon), contenu: await lePdf() }],
    });
    await marquer("confirmation");
  }

  // 3. Les gérants sont prévenus de la vente.
  const gerants = env.emailGerants();
  if (!bon.notif_gerants_le && gerants.length) {
    const { sujet, html } = emailVenteGerants(infos(bon));
    await envoyerEmail({ a: gerants.map((email) => ({ email })), sujet, html });
    await marquer("gerants");
  }
}

/** Colonnes à lire pour reconstituer un bon (PDF, e-mails). */
export const COLONNES_BON =
  "id, code, montant_centimes, acheteur_nom, acheteur_email, beneficiaire_nom, beneficiaire_email, message, envoyer_a, date_envoi, expire_le, envoye_le, confirmation_le, notif_gerants_le";

export { nomFichier as nomFichierBon };

/**
 * Envoi manuel depuis le back-office : vente au comptoir, ou renvoi à la
 * demande d'un client qui n'a rien reçu. Le message est celui du détenteur.
 */
export async function envoyerBonA(bon: LigneBon, email: string, nom: string | null) {
  const pour = bon.envoyer_a === "beneficiaire" && email === bon.beneficiaire_email ? "beneficiaire" : "acheteur";
  const { sujet, html } = emailRemise(infos(bon), pour);
  await envoyerEmail({
    a: [{ email, nom }],
    sujet,
    html,
    piecesJointes: [{ nom: nomFichier(bon), contenu: await pdfDuBon(bon) }],
  });
}
