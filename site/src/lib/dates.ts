/** Le restaurant vit à l'heure de Paris, quel que soit le fuseau du serveur. */

export function aujourdhuiParis(maintenant: Date = new Date()): string {
  return new Intl.DateTimeFormat("fr-CA", {
    timeZone: "Europe/Paris",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(maintenant); // AAAA-MM-JJ
}

export function ajouterJours(isoDate: string, jours: number): string {
  const d = new Date(`${isoDate}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + jours);
  return d.toISOString().slice(0, 10);
}

export function dateLongue(isoDate: string): string {
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${isoDate}T12:00:00Z`),
  );
}

export function dateCourte(isoDate: string): string {
  const [a, m, j] = isoDate.slice(0, 10).split("-");
  return `${j}/${m}/${a}`;
}
