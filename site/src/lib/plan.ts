// Plan de salle : types partagés entre le serveur et les composants de l'espace équipe.

export type Salle = {
  id: string;
  nom: string;
  ordre: number;
  active: boolean;
  reservable_en_ligne: boolean;
  largeur: number;
  hauteur: number;
};

export type TablePlan = {
  id: string;
  salle_id: string;
  nom: string;
  places: number;
  forme: "rect" | "rond";
  x: number;
  y: number;
  largeur: number;
  hauteur: number;
  active: boolean;
};

export type Liaison = { table_a: string; table_b: string };

/** Placement d'une réservation : table → réservation, pour un service. */
export type Placement = { reservation_id: string; table_id: string; service: "midi" | "soir" };

/** Supabase renvoie les numeric en texte : on les remet en nombres. */
export function normaliserTable(t: Record<string, unknown>): TablePlan {
  return {
    id: String(t.id),
    salle_id: String(t.salle_id),
    nom: String(t.nom),
    places: Number(t.places),
    forme: t.forme === "rond" ? "rond" : "rect",
    x: Number(t.x),
    y: Number(t.y),
    largeur: Number(t.largeur),
    hauteur: Number(t.hauteur),
    active: Boolean(t.active),
  };
}

/** « S3 + S4 » pour une liste d'identifiants de tables. */
export function nomsTables(ids: string[], tables: TablePlan[]): string {
  return ids
    .map((id) => tables.find((t) => t.id === id))
    .filter((t): t is TablePlan => !!t)
    .sort((a, b) => a.nom.localeCompare(b.nom, "fr", { numeric: true }))
    .map((t) => t.nom)
    .join(" + ");
}

/** Taille par défaut d'une nouvelle table selon son nombre de places. */
export function tailleParDefaut(places: number): { largeur: number; hauteur: number; forme: "rect" | "rond" } {
  if (places <= 2) return { largeur: 2, hauteur: 2, forme: "rect" };
  if (places <= 4) return { largeur: 4, hauteur: 2, forme: "rect" };
  if (places <= 6) return { largeur: 6, hauteur: 2, forme: "rect" };
  return { largeur: 5, hauteur: 5, forme: "rond" };
}

/** S1, S2 … S10 dans l'ordre naturel. */
export const parNom = (a: { nom: string }, b: { nom: string }) => a.nom.localeCompare(b.nom, "fr", { numeric: true });
