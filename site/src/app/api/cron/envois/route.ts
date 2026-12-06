import { NextResponse } from "next/server";
import { supabaseService } from "@/lib/supabase/serveur";
import { envoyerCeQuiReste, type LigneBon } from "@/lib/emission";
import { env } from "@/lib/env";

/**
 * Chaque matin : envoie aux bénéficiaires les bons programmés pour aujourd'hui
 * (par exemple le 25 décembre). Appelé par la tâche planifiée de l'hébergeur,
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

  return NextResponse.json({ envoyes: bons.length - echecs.length, echecs }, { status: echecs.length ? 500 : 200 });
}
