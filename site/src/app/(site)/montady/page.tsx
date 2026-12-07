import type { Metadata } from "next";
import Link from "next/link";
import { EnTetePage } from "@/components/EnTetePage";
import { Apparition } from "@/components/Apparition";

export const metadata: Metadata = {
  title: "Découvrir Montady et ses environs",
  description:
    "Oppidum d’Ensérune, tunnel du Malpas, Colombiers, Canal du Midi, écluses de Fonseranes, cathédrale Saint-Nazaire : que voir autour du Restaurant La Tour à Montady.",
};

const LIEUX = [
  {
    nom: "L’oppidum d’Ensérune",
    lieu: "Nissan-lez-Ensérune",
    texte:
      "Perché sur sa colline, ce site du IIIᵉ siècle avant notre ère fut une place commerciale animée, tenue par des aristocrates gaulois. Son panorama embrasse l’étang asséché de Montady et ses parcelles rayonnantes.",
  },
  {
    nom: "Le tunnel du Malpas",
    lieu: "Canal du Midi",
    texte:
      "Creusé au XVIIᵉ siècle par Pierre-Paul Riquet, il permet au canal de traverser la colline. Les reflets de l’eau sur la roche lui donnent une atmosphère singulière.",
  },
  {
    nom: "Le village de Colombiers",
    lieu: "À quelques minutes",
    texte: "Un charme méditerranéen le long du Canal du Midi, pour une escapade paisible et authentique.",
  },
  {
    nom: "Le Canal du Midi",
    lieu: "À quelques kilomètres",
    texte:
      "Chef-d’œuvre du XVIIᵉ siècle reliant la Méditerranée à l’Atlantique. Ses berges ombragées de platanes invitent à la promenade, avant ou après le repas.",
  },
  {
    nom: "Les neuf écluses de Fonseranes",
    lieu: "Béziers",
    texte: "Une série d’écluses spectaculaire, où l’on regarde monter et descendre les péniches.",
  },
  {
    nom: "La cathédrale Saint-Nazaire",
    lieu: "Béziers",
    texte: "Majestueuse, elle domine l’Orb. De sa tour, la vue panoramique sur la ville et la plaine est exceptionnelle.",
  },
];

export default function PageMontady() {
  return (
    <main>
      <EnTetePage
        surtitre="Avant ou après le repas"
        titre="Autour de Montady"
        intro="Histoire, canal et paysages : une journée complète, avec une pause gourmande face à l’étang."
        image="/images/og-image.jpg"
        alt="La plaine de l’étang de Montady vue depuis la terrasse"
      />
      <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
        <ol className="grid gap-px bg-trait md:grid-cols-2 lg:grid-cols-3">
          {LIEUX.map((l, i) => (
            <Apparition key={l.nom} delai={(i % 3) * 120} className="h-full bg-papier p-8 sm:p-10">
              <li>
                <p className="titre text-5xl text-cuivre/40">{String(i + 1).padStart(2, "0")}</p>
                <h2 className="titre mt-4 text-3xl text-nuit">{l.nom}</h2>
                <p className="surtitre mt-2 text-cuivre-fonce">{l.lieu}</p>
                <p className="mt-5 leading-relaxed text-anthracite/85">{l.texte}</p>
              </li>
            </Apparition>
          ))}
        </ol>
      </section>
      <section className="bg-creme-fonce px-5 py-20 text-center sm:px-8">
        <h2 className="titre text-4xl text-nuit sm:text-5xl">Terminez la journée à table</h2>
        <Link href="/reserver" className="btn mt-8">
          Réserver
        </Link>
      </section>
    </main>
  );
}
