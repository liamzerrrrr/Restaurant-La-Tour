/**
 * Montants : le client tape des euros (« 80 », « 71,80 », « 71.8 ») ; tout le
 * reste du système compte en centimes entiers, pour ne jamais arrondir faux.
 */

export function eurosVersCentimes(saisie: string | number): number | null {
  const texte = String(saisie).trim().replace(/\s|€/g, "").replace(",", ".");
  if (!/^\d{1,5}(\.\d{1,2})?$/.test(texte)) return null;
  const [entiers, decimales = ""] = texte.split(".");
  return Number(entiers) * 100 + Number(decimales.padEnd(2, "0"));
}

const formateur = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

export function formaterEuros(centimes: number): string {
  // Intl insère des espaces insécables fines : on les garde, elles évitent qu'un
  // montant soit coupé en fin de ligne.
  return formateur.format(centimes / 100);
}

/** Version pour le PDF, dont les polices standard ignorent l'espace fine. */
export function formaterEurosSimple(centimes: number): string {
  return formaterEuros(centimes).replace(/[  ]/g, " ");
}
