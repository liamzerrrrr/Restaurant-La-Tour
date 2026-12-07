import type { Metadata } from "next";
import { EnTetePage } from "@/components/EnTetePage";

export const metadata: Metadata = { title: "Nos partenaires" };

type Partenaire = { nom: string; activite: string; contact?: string; site?: string };

const PARTENAIRES: Partenaire[] = [
  { nom: "Créiva", activite: "Communication, impression, événementiel et décoration à Béziers", site: "https://www.creiva.fr/public/pages/accueil.php" },
  { nom: "Brigitte & Jean-Claude Gouty", activite: "Chambres d’hôtes au cœur des vignobles, à Puisserguier", contact: "06 61 19 02 59" },
  { nom: "Hérault Vin Sélection", activite: "Une table, un vin — dégustations", contact: "06 17 54 94 99" },
  { nom: "Cellar Concept", activite: "Cave à vins, 15 rue du Pin à Montady", contact: "04 11 27 04 27" },
  { nom: "Sandra Estelles", activite: "Photographe à Béziers : mariage, grossesse, nouveau-né, famille", site: "https://www.sandraestelles.com/" },
];

export default function PagePartenaires() {
  return (
    <main>
      <EnTetePage surtitre="Ils nous accompagnent" titre="Nos partenaires" />
      <section className="mx-auto max-w-4xl px-5 py-20 sm:px-8">
        <ul className="divide-y divide-trait">
          {PARTENAIRES.map((p) => (
            <li key={p.nom} className="grid gap-2 py-8 sm:grid-cols-[1fr_1.5fr_auto] sm:items-baseline sm:gap-8">
              <h2 className="titre text-3xl text-nuit">{p.nom}</h2>
              <p className="text-anthracite/85">{p.activite}</p>
              {p.contact && (
                <a href={`tel:${p.contact.replace(/\s/g, "")}`} className="whitespace-nowrap text-cuivre-fonce">
                  {p.contact}
                </a>
              )}
              {p.site && (
                <a href={p.site} target="_blank" rel="noopener" className="lien-trait surtitre whitespace-nowrap text-cuivre-fonce">
                  Découvrir {p.nom}
                </a>
              )}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
