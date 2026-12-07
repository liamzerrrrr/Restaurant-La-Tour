import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { EnTetePage } from "@/components/EnTetePage";
import { Apparition } from "@/components/Apparition";
import { MAISON } from "@/lib/maison";

export const metadata: Metadata = {
  title: "Le restaurant",
  description:
    "Au pied de la tour sarrasine, face à l’étang de Montady : la salle, la terrasse panoramique et la cuisine de saison du chef Tony Mattu.",
};

const CHAPITRES = [
  {
    surtitre: "Le chef",
    titre: `${MAISON.chef}, une cuisine qui suit les saisons`,
    texte: [
      "Sous la direction du chef Tony Mattu, La Tour propose une cuisine qui célèbre les saveurs de chaque saison. Les plats évoluent au rythme des arrivages et mettent en valeur les produits frais de la région.",
      "Une cuisine française préparée avec soin et créativité, pour découvrir ou redécouvrir les classiques, toujours avec une petite touche inattendue.",
    ],
    image: "/images/galerie-3.jpg",
    alt: "Le chef flambe une préparation en cuisine",
  },
  {
    surtitre: "La salle",
    titre: "Une salle chaleureuse, face à l’étang",
    texte: [
      "Le côté bar est séparé de la salle de restaurant, coquette, aux tables bien mises. La fresque murale rappelle que nous sommes face à l’étang.",
      "Tout le village et les habitants des environs s’y retrouvent, pour un déjeuner en semaine comme pour un dîner qui compte.",
    ],
    image: "/images/salle.jpg",
    alt: "La salle du restaurant, fauteuils cuivrés et suspensions dorées",
  },
  {
    surtitre: "La terrasse",
    titre: "Une terrasse panoramique",
    texte: [
      "La terrasse offre une vue imprenable sur les alentours et sur l’étang asséché de Montady. Couverte, elle se profite au soleil comme à l’abri.",
      "En cave, les meilleures bouteilles de la région n’attendent plus que votre accord pour s’inviter à votre table.",
    ],
    image: "/images/terrasse.jpg",
    alt: "Une table dressée sur la terrasse, au soleil",
  },
];

export default function PageRestaurant() {
  return (
    <main>
      <EnTetePage
        surtitre="Montady · depuis le village"
        titre="Le restaurant"
        intro="Face à l’étang asséché de Montady, au pied de la tour sarrasine : l’une des adresses incontournables du village."
        image="/images/hero.jpg"
        alt="La terrasse panoramique du restaurant"
      />

      {CHAPITRES.map((c, i) => (
        <section key={c.surtitre} className={i % 2 ? "bg-creme-fonce" : ""}>
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-24 sm:px-8 lg:grid-cols-2 lg:gap-24">
            <Apparition className={`relative aspect-[4/5] overflow-hidden ${i % 2 ? "lg:order-2" : ""}`}>
              <Image src={c.image} alt={c.alt} fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
            </Apparition>
            <Apparition delai={150}>
              <p className="surtitre text-cuivre-fonce">{c.surtitre}</p>
              <h2 className="titre mt-5 text-4xl text-nuit sm:text-5xl">{c.titre}</h2>
              <span className="filet mt-8" aria-hidden />
              <div className="mt-8 space-y-5 text-lg leading-relaxed">
                {c.texte.map((t) => (
                  <p key={t}>{t}</p>
                ))}
              </div>
            </Apparition>
          </div>
        </section>
      ))}

      <section className="bg-nuit px-5 py-24 text-center text-creme sm:px-8">
        <p className="surtitre text-or">Repas de famille, baptêmes, communions, banquets</p>
        <h2 className="titre mx-auto mt-5 max-w-3xl text-4xl sm:text-5xl">Vos événements à La Tour</h2>
        <p className="mx-auto mt-6 max-w-xl text-creme/75">Parlez-nous de votre projet : nous vous préparons une proposition sur mesure.</p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Link href="/contact" className="btn">
            Demander un devis
          </Link>
          <Link href="/reserver" className="btn btn-clair">
            Réserver une table
          </Link>
        </div>
      </section>
    </main>
  );
}
