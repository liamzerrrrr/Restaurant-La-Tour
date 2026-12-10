import type { Metadata } from "next";
import Image from "next/image";
import { EnTetePage } from "@/components/EnTetePage";

export const metadata: Metadata = { title: "Nos partenaires" };

type Partenaire = {
  nom: string;
  activite: string;
  contact?: string;
  site?: string;
  logo?: { src: string; l: number; h: number };
};

const PARTENAIRES: Partenaire[] = [
  { nom: "Créiva", activite: "Communication, impression, événementiel et décoration à Béziers", site: "https://www.creiva.fr/public/pages/accueil.php", logo: { src: "/images/partenaires/creiva.svg", l: 190, h: 75 } },
  { nom: "Brigitte & Jean-Claude Gouty", activite: "Chambres d’hôtes au cœur des vignobles, à Puisserguier", contact: "06 61 19 02 59" },
  { nom: "Hérault Vin Sélection", activite: "Une table, un vin — dégustations", contact: "06 17 54 94 99", logo: { src: "/images/partenaires/grand-terroir-herault-vin-selection.webp", l: 280, h: 159 } },
  { nom: "Cellar Concept", activite: "Cave à vins, 15 rue du Pin à Montady", contact: "04 11 27 04 27", logo: { src: "/images/partenaires/cellar-concept.webp", l: 320, h: 180 } },
  { nom: "Sandra Estelles", activite: "Photographe à Béziers : mariage, grossesse, nouveau-né, famille", site: "https://www.sandraestelles.com/", logo: { src: "/images/partenaires/sandra-estelles-photographe.webp", l: 320, h: 102 } },
];

export default function PagePartenaires() {
  return (
    <main>
      <EnTetePage surtitre="Ils nous accompagnent" titre="Nos partenaires" />
      <section className="mx-auto max-w-4xl px-5 py-20 sm:px-8">
        <ul className="divide-y divide-trait">
          {PARTENAIRES.map((p) => {
            const logo = (
              <div className="flex h-28 w-full items-center justify-center bg-papier p-4 sm:w-48">
                {p.logo ? (
                  <Image
                    src={p.logo.src}
                    alt={`Logo ${p.nom}`}
                    width={p.logo.l}
                    height={p.logo.h}
                    unoptimized
                    className="max-h-20 w-auto object-contain"
                  />
                ) : (
                  <span className="titre text-center text-2xl leading-tight text-cuivre-fonce">{p.nom}</span>
                )}
              </div>
            );
            return (
              <li key={p.nom} className="grid gap-5 py-8 sm:grid-cols-[12rem_1fr] sm:items-center sm:gap-10">
                {p.site ? (
                  <a href={p.site} target="_blank" rel="noopener" aria-label={`Site de ${p.nom}`} className="transition-opacity hover:opacity-80">
                    {logo}
                  </a>
                ) : (
                  logo
                )}
                <div className="grid gap-2">
                  <h2 className="titre text-3xl text-nuit">{p.nom}</h2>
                  <p className="text-anthracite/85">{p.activite}</p>
                  <div className="mt-1 flex flex-wrap gap-x-6 gap-y-2">
                    {p.contact && (
                      <a href={`tel:${p.contact.replace(/\s/g, "")}`} className="whitespace-nowrap text-cuivre-fonce">
                        {p.contact}
                      </a>
                    )}
                    {p.site && (
                      <a href={p.site} target="_blank" rel="noopener" className="lien-trait surtitre whitespace-nowrap text-cuivre-fonce">
                        Voir le site de {p.nom}
                      </a>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
