import Link from "next/link";
import { MAISON, RESERVATION_EN_LIGNE } from "@/lib/maison";

/**
 * Bouton « Réserver » unique pour tout le site : vers le module en ligne
 * quand il est actif, sinon un appel au restaurant.
 */
export function BoutonReserver({
  className = "btn",
  libelle = "Réserver une table",
  libelleTelephone = `Réserver au ${MAISON.telephone}`,
  utm = "",
}: {
  className?: string;
  libelle?: string;
  libelleTelephone?: string;
  utm?: string;
}) {
  if (RESERVATION_EN_LIGNE) {
    return (
      <Link href={`/reserver${utm}`} className={className}>
        {libelle}
      </Link>
    );
  }
  return (
    <a href={`tel:${MAISON.telephoneLien}`} className={className} aria-label={`Réserver par téléphone au ${MAISON.telephone}`}>
      {libelleTelephone}
    </a>
  );
}
