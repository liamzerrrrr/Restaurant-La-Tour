import { LIBELLE_STATUT, type Fiche } from "@/lib/fiche";

export function Pastille({ statut }: { statut: Fiche["statut"] }) {
  const style = {
    actif: "bg-ok/10 text-ok",
    utilise: "bg-anthracite/10 text-anthracite",
    annule: "bg-alerte/10 text-alerte",
    expire: "bg-cuivre-pale text-cuivre-fonce",
  }[statut];
  return <span className={`inline-block px-2 py-0.5 text-xs ${style}`}>{LIBELLE_STATUT[statut]}</span>;
}
