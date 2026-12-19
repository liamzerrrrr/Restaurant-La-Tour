import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BoutonReserver } from "@/components/BoutonReserver";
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
    image: "/images/photos/dressage-lamelles-de-truffe-la-tour.webp",
    alt: "En cuisine, une pensée posée sur des lamelles de truffe",
  },
  {
    surtitre: "La salle",
    titre: "Une salle chaleureuse, face à l’étang",
    texte: [
      "Le côté bar est séparé de la salle de restaurant, coquette, aux tables bien mises. La fresque murale rappelle que nous sommes face à l’étang.",
      "Tout le village et les habitants des environs s’y retrouvent, pour un déjeuner en semaine comme pour un dîner qui compte.",
    ],
    image: "/images/photos/salle-restaurant-la-tour-montady.webp",
    alt: "La salle du restaurant, fauteuils cuivrés et suspensions dorées",
  },
  {
    surtitre: "La terrasse",
    titre: "Une terrasse panoramique",
    texte: [
      "La terrasse offre une vue imprenable sur les alentours et sur l’étang asséché de Montady. Couverte, elle se profite au soleil comme à l’abri.",
      "En cave, les meilleures bouteilles de la région n’attendent plus que votre accord pour s’inviter à votre table.",
    ],
    image: "/images/photos/table-dressee-terrasse-restaurant-la-tour.webp",
    alt: "Une table dressée sur la terrasse, au soleil",
  },
];

const GALERIE = [
  { src: "porcelet-grille-shiitakes-restaurant-la-tour", alt: "Porcelet grillé, shiitakés rôtis, pommes grenaille et julienne de carottes, dressé sur la fonte", l: 1080, h: 1350 },
  { src: "enseigne-restaurant-la-tour-montady", alt: "L’enseigne du restaurant La Tour, en acier découpé", l: 1800, h: 1200 },
  { src: "terrasse-ombragee-restaurant-la-tour-montady", alt: "La terrasse couverte, stores baissés sur la campagne", l: 1800, h: 1200 },
  { src: "flambage-en-cuisine-restaurant-la-tour", alt: "Un flambage en cuisine", l: 1080, h: 1080 },
  { src: "assiette-betterave-fleurs-restaurant-la-tour", alt: "Assiette de betteraves, tuiles rouges et pensée jaune, vue du dessus", l: 1440, h: 1800 },
  { src: "sauce-nappee-viande-girolles-la-tour", alt: "La sauce nappée sur une viande grillée, au moment du service", l: 1351, h: 1800 },
  { src: "salle-et-cave-a-vins-restaurant-la-tour", alt: "Tables dressées devant la cave à vins du restaurant", l: 1200, h: 1800 },
  { src: "terrine-pensee-comestible-restaurant-la-tour", alt: "Terrine dressée, perles noires et pensée comestible", l: 1351, h: 1800 },
  { src: "truffes-noires-cuisine-restaurant-la-tour", alt: "Truffes noires sur le plan de travail de la cuisine", l: 1351, h: 1800 },
  { src: "filet-de-poisson-tuile-croustillante-la-tour", alt: "Filet de poisson, tuile croustillante et jeunes pousses", l: 1351, h: 1800 },
  { src: "dressage-assiette-cuisine-restaurant-la-tour", alt: "En cuisine, le dressage d’une assiette", l: 1200, h: 1800 },
  { src: "vue-etang-de-montady-depuis-la-tour", alt: "L’étang de Montady et ses parcelles en étoile, vus depuis le restaurant", l: 1800, h: 1200 },
  { src: "bar-restaurant-la-tour-montady", alt: "Le comptoir du bar et ses tireuses", l: 1200, h: 1800 },
  { src: "pave-de-poisson-haricots-verts-la-tour", alt: "Pavé de poisson snacké sur haricots verts", l: 1440, h: 1800 },
  { src: "dessert-fruits-chantilly-restaurant-la-tour", alt: "Dessert de fruits frais, chantilly et coulis rouge", l: 1200, h: 1800 },
  { src: "devanture-entree-restaurant-la-tour", alt: "L’entrée du restaurant et du bar, côté rue", l: 1800, h: 1200 },
];

export default function PageRestaurant() {
  return (
    <main>
      <EnTetePage
        surtitre="Montady · depuis le village"
        titre="Le restaurant"
        intro="Face à l’étang asséché de Montady, au pied de la tour sarrasine : l’une des adresses incontournables du village."
        image="/images/photos/terrasse-panoramique-vue-etang-restaurant-la-tour.webp"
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

      <section className="bg-nuit text-creme">
        <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
          <Apparition className="text-center">
            <p className="surtitre text-or">L’équipe</p>
            <h2 className="titre mx-auto mt-5 max-w-3xl text-4xl sm:text-5xl">En cuisine comme en salle, une seule équipe</h2>
          </Apparition>
          <Apparition delai={150} className="relative mt-12 aspect-[4/3] overflow-hidden sm:aspect-[16/9]">
            <Image
              src="/images/photos/equipe-restaurant-la-tour-montady.webp"
              alt="L’équipe du Restaurant La Tour réunie sur la terrasse, face à la plaine de Montady"
              fill
              sizes="(min-width: 1280px) 1200px, 100vw"
              className="object-cover object-top"
            />
          </Apparition>
        </div>
      </section>

      <section className="bg-creme-fonce">
        <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
          <Apparition className="text-center">
            <p className="surtitre text-cuivre-fonce">En images</p>
            <h2 className="titre mt-5 text-4xl text-nuit sm:text-5xl">La Tour, de la cuisine à la table</h2>
          </Apparition>
          <div className="mt-12 columns-2 gap-3 sm:gap-4 lg:columns-3 [&>*]:mb-3 sm:[&>*]:mb-4">
            {GALERIE.map((g) => (
              <div key={g.src} className="break-inside-avoid overflow-hidden">
                <Image
                  src={`/images/photos/${g.src}.webp`}
                  alt={g.alt}
                  width={g.l}
                  height={g.h}
                  sizes="(min-width: 1024px) 30vw, 50vw"
                  className="h-auto w-full transition-transform duration-700 hover:scale-[1.03]"
                />
              </div>
            ))}
          </div>
          <div className="mt-12 text-center">
            <Link href="/galerie" className="lien-trait capitales inline-block text-xs text-cuivre-fonce">
              Voir toute la galerie
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-nuit px-5 py-24 text-center text-creme sm:px-8">
        <p className="surtitre text-or">Repas de famille, baptêmes, communions, banquets</p>
        <h2 className="titre mx-auto mt-5 max-w-3xl text-4xl sm:text-5xl">Vos événements à La Tour</h2>
        <p className="mx-auto mt-6 max-w-xl text-creme/75">Parlez-nous de votre projet : nous vous préparons une proposition sur mesure.</p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Link href="/contact" className="btn">
            Demander un devis
          </Link>
          <BoutonReserver className="btn btn-clair" />
        </div>
      </section>
    </main>
  );
}
