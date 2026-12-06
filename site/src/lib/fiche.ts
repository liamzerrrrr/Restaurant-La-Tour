/** Ce que la base rend pour un bon (fonction SQL fiche_bon). */
export type Fiche = {
  id: string;
  code: string;
  reference_papier: string | null;
  montant_centimes: number;
  statut: "actif" | "utilise" | "annule" | "expire";
  canal: "en_ligne" | "sur_place" | "reprise_papier";
  beneficiaire_nom: string | null;
  acheteur_nom: string | null;
  message: string | null;
  achete_le: string;
  expire_le: string;
  utilise_le: string | null;
  utilise_par: string | null;
  annule_le: string | null;
  motif_annulation: string | null;
};

export const LIBELLE_STATUT: Record<Fiche["statut"], string> = {
  actif: "Valable",
  utilise: "Utilisé",
  annule: "Annulé",
  expire: "Expiré",
};

export const LIBELLE_CANAL: Record<Fiche["canal"], string> = {
  en_ligne: "Vendu en ligne",
  sur_place: "Vendu sur place",
  reprise_papier: "Bon papier repris",
};

const horodatage = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "Europe/Paris",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export function dateHeure(iso: string): string {
  return horodatage.format(new Date(iso)).replace(" ", " à ");
}

/** Statut affiché, calculé comme en base : « expiré » n'est jamais stocké. */
export function statutAffiche(statut: string, expireLe: string, aujourdhui: string): Fiche["statut"] {
  if (statut === "actif" && expireLe < aujourdhui) return "expire";
  return statut as Fiche["statut"];
}
