import { HORAIRES } from "@/lib/maison";

/** « Ouvert ce midi et ce soir », calculé à l'heure de Paris. */
export function ouvertureDuJour(maintenant: Date = new Date()): { jour: string; midi: boolean; soir: boolean } {
  const nom = new Intl.DateTimeFormat("fr-FR", { weekday: "long", timeZone: "Europe/Paris" }).format(maintenant);
  const j = HORAIRES.semaine.find((x) => x.jour.toLowerCase() === nom.toLowerCase()) ?? HORAIRES.semaine[0];
  return { jour: j.jour, midi: j.midi, soir: j.soir };
}

export function phraseOuverture(o: { midi: boolean; soir: boolean }): string {
  if (o.midi && o.soir) return "Ouvert aujourd’hui, midi et soir";
  if (o.midi) return "Ouvert aujourd’hui au déjeuner";
  if (o.soir) return "Ouvert ce soir";
  return "Fermé aujourd’hui — réservez pour un autre jour";
}
