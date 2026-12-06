/** Instant UTC correspondant à minuit, heure de Paris, le jour donné (AAAA-MM-JJ). */
export function minuitParis(isoDate: string): Date {
  const [a, m, j] = isoDate.split("-").map(Number);
  const midiUtc = new Date(Date.UTC(a, m - 1, j, 12));
  const decalage = new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Paris", timeZoneName: "longOffset" })
    .formatToParts(midiUtc)
    .find((p) => p.type === "timeZoneName")!.value; // « GMT+01:00 » ou « GMT+02:00 »
  const [, signe, h, min] = decalage.match(/GMT([+-])(\d{2}):(\d{2})/) ?? ["", "+", "00", "00"];
  const minutes = (signe === "-" ? -1 : 1) * (Number(h) * 60 + Number(min));
  return new Date(Date.UTC(a, m - 1, j) - minutes * 60_000);
}

/** Premier et dernier jour d'un mois « AAAA-MM ». */
export function bornesMois(mois: string): { du: string; au: string; lendemain: string } {
  const [a, m] = mois.split("-").map(Number);
  const dernier = new Date(Date.UTC(a, m, 0)).getUTCDate();
  const mm = String(m).padStart(2, "0");
  const suivant = m === 12 ? `${a + 1}-01-01` : `${a}-${String(m + 1).padStart(2, "0")}-01`;
  return { du: `${a}-${mm}-01`, au: `${a}-${mm}-${String(dernier).padStart(2, "0")}`, lendemain: suivant };
}

export function moisValide(mois: string | undefined): mois is string {
  return !!mois && /^\d{4}-(0[1-9]|1[0-2])$/.test(mois);
}

export function nomMois(mois: string): string {
  return new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${mois}-15T12:00:00Z`));
}
