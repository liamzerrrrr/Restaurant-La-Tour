import "server-only";
import { supabaseService } from "@/lib/supabase/serveur";
import { envoyerEmail, emailAvisResa, emailConfirmationResa, emailRappelResa } from "@/lib/email";
import { env } from "@/lib/env";

export type Reservation = {
  id: string;
  jeton: string;
  jour: string; // AAAA-MM-JJ
  heure: string; // HH:MM:SS
  service: "midi" | "soir";
  couverts: number;
  nom: string;
  telephone: string;
  email: string | null;
  message: string | null;
  statut: "confirmee" | "annulee" | "venue" | "absente";
  annulee_par: "client" | "restaurant" | null;
  source: "en_ligne" | "telephone" | "sur_place";
  confirmation_le: string | null;
  rappel_le: string | null;
  avis_le: string | null;
  salle_demandee: string | null;
};

export type ReglagesResa = { ouvertEnLigne: boolean; maxCouverts: number; horizonJours: number; lienAvis: string | null };

export async function lireReglagesResa(): Promise<ReglagesResa> {
  const { data } = await supabaseService().from("reglages_resa").select("ouvert_en_ligne, max_couverts_en_ligne, horizon_jours, lien_avis_google").single();
  return {
    ouvertEnLigne: data?.ouvert_en_ligne ?? true,
    maxCouverts: data?.max_couverts_en_ligne ?? 8,
    horizonJours: data?.horizon_jours ?? 60,
    lienAvis: data?.lien_avis_google ?? null,
  };
}

export const heureCourte = (h: string) => h.slice(0, 5).replace(":", " h ");

export const lienGestion = (jeton: string) => `${env.siteUrl()}/reservation/${jeton}`;

/** Confirmation (ou nouvelle confirmation après modification). N'échoue jamais la réservation elle-même. */
export async function envoyerConfirmation(r: Reservation, modifiee = false) {
  if (!r.email) return;
  try {
    const { sujet, html } = emailConfirmationResa(r, lienGestion(r.jeton), modifiee);
    await envoyerEmail({ a: [{ email: r.email, nom: r.nom }], sujet, html });
    await supabaseService().rpc("marquer_resa", { p_resa: r.id, p_type: "confirmation" });
  } catch (e) {
    console.error("Confirmation de réservation non envoyée", r.id, e);
  }
}

/** Tâche du matin : rappels pour demain, invitations à laisser un avis pour hier. */
export async function envoisResaDuMatin() {
  const db = supabaseService();
  const bilan = { rappels: 0, avis: 0, echecs: 0 };

  const { data: rappels } = await db.rpc("resas_a_rappeler");
  for (const r of (rappels ?? []) as Reservation[]) {
    try {
      const { sujet, html } = emailRappelResa(r, lienGestion(r.jeton));
      await envoyerEmail({ a: [{ email: r.email!, nom: r.nom }], sujet, html });
      await db.rpc("marquer_resa", { p_resa: r.id, p_type: "rappel" });
      bilan.rappels++;
    } catch {
      bilan.echecs++;
    }
  }

  const { lienAvis } = await lireReglagesResa();
  if (lienAvis) {
    const { data: avis } = await db.rpc("resas_pour_avis");
    for (const r of (avis ?? []) as Reservation[]) {
      try {
        const { sujet, html } = emailAvisResa(r, lienAvis);
        await envoyerEmail({ a: [{ email: r.email!, nom: r.nom }], sujet, html });
        await db.rpc("marquer_resa", { p_resa: r.id, p_type: "avis" });
        bilan.avis++;
      } catch {
        bilan.echecs++;
      }
    }
  }
  return bilan;
}
