import "server-only";
import { supabasePublic } from "@/lib/supabase/serveur";

export type Raccourci = { libelle: string; euros: number };

export type Reglages = {
  montantMinEuros: number;
  montantMaxEuros: number;
  dureeValiditeMois: number;
  raccourcis: Raccourci[];
  ventesOuvertes: boolean;
};

/** Valeurs du cahier des charges, utilisées si la base n'est pas joignable. */
export const REGLAGES_PAR_DEFAUT: Reglages = {
  montantMinEuros: 30,
  montantMaxEuros: 500,
  dureeValiditeMois: 12,
  raccourcis: [
    { libelle: "50 €", euros: 50 },
    { libelle: "100 €", euros: 100 },
    { libelle: "150 €", euros: 150 },
  ],
  ventesOuvertes: true,
};

export async function lireReglages(): Promise<Reglages> {
  try {
    const { data, error } = await supabasePublic().from("reglages").select("*").single();
    if (error || !data) throw error ?? new Error("réglages absents");
    return {
      montantMinEuros: data.montant_min_euros,
      montantMaxEuros: data.montant_max_euros,
      dureeValiditeMois: data.duree_validite_mois,
      raccourcis: (data.raccourcis as Raccourci[]) ?? [],
      ventesOuvertes: data.ventes_ouvertes,
    };
  } catch {
    return REGLAGES_PAR_DEFAUT;
  }
}
