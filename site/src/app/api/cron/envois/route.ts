import { NextResponse } from "next/server";
import { supabaseService } from "@/lib/supabase/serveur";
import { envoyerCeQuiReste, type LigneBon } from "@/lib/emission";
import { env } from "@/lib/env";
import { envoisResaDuMatin } from "@/lib/resa";

/**
 * Chaque matin : envoie les cartes cadeaux programmées pour aujourd'hui, les
 * rappels des réservations de demain et les invitations à laisser un avis. Appelé par la tâche planifiée de l'hébergeur,
 * qui présente le secret CRON_SECRET.
 */
export async function GET(requete: Request) {
  if (requete.headers.get("authorization") !== `Bearer ${env.cronSecret()}`) {
    return NextResponse.json({ erreur: "Non autorisé." }, { status: 401 });
  }

  const { data, error } = await supabaseService().rpc("bons_a_envoyer");
  if (error) return NextResponse.json({ erreur: error.message }, { status: 500 });

  const bons = (data ?? []) as LigneBon[];
  const echecs: string[] = [];
  for (const bon of bons) {
    try {
      await envoyerCeQuiReste(bon);
    } catch (e) {
      console.error(`Envoi du bon ${bon.code} en échec`, e);
      echecs.push(bon.code);
    }
  }

  // Réservations : rappel la veille, invitation à laisser un avis le lendemain.
  const resa = await envoisResaDuMatin();

  return NextResponse.json(
    { cartes: { envoyees: bons.length - echecs.length, echecs }, reservations: resa },
    { status: echecs.length || resa.echecs ? 500 : 200 },
  );
}
