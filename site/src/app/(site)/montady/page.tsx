import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { EnTetePage } from "@/components/EnTetePage";
import { Apparition } from "@/components/Apparition";
import { MAISON } from "@/lib/maison";

const URL_PAGE = "https://www.latourdemontady.com/montady";

export const metadata: Metadata = {
  title: "Que voir autour de Montady ? Étang, Canal du Midi, Fonseranes, Béziers",
  description:
    "Étang de Montady, oppidum d’Ensérune, tunnel du Malpas, Colombiers, Canal du Midi, écluses de Fonseranes et cathédrale Saint-Nazaire : les plus beaux sites autour du Restaurant La Tour, en photos.",
  alternates: { canonical: "/montady" },
  openGraph: {
    title: "Découvrir Montady et ses environs | Restaurant La Tour",
    description: "Histoire, canal et paysages autour de Montady, avec une pause gourmande face à l’étang.",
    images: [{ url: "/images/montady/etang-de-montady-vue-aerienne-parcelles-rayonnantes.webp", width: 1536, height: 864 }],
    type: "article",
  },
};

type Photo = { src: string; alt: string; l: number; h: number };
type Lieu = { id: string; nom: string; lieu: string; paragraphes: string[]; photos: Photo[] };

const p = (nom: string, alt: string, l: number, h: number): Photo => ({ src: `/images/montady/${nom}.webp`, alt, l, h });

const LIEUX: Lieu[] = [
  {
    id: "oppidum-enserune",
    nom: "L’oppidum d’Ensérune",
    lieu: "Nissan-lez-Ensérune",
    paragraphes: [
      "Perché sur sa colline, l’oppidum d’Ensérune fut l’un des grands sites gaulois du Languedoc : une place commerciale animée, tenue par une aristocratie locale qui échangeait avec tout le bassin méditerranéen. Le site et son musée racontent cette histoire.",
      "Depuis le promontoire, le panorama sur l’étang asséché de Montady est l’un des plus beaux de la région : ses parcelles dessinent une immense roue, parfaitement lisible vue d’en haut.",
    ],
    photos: [p("etang-asseche-de-montady-drone-oppidum-enserune", "L’étang asséché de Montady et ses parcelles en étoile, vus du ciel au-dessus de l’oppidum d’Ensérune", 864, 1536)],
  },
  {
    id: "tunnel-du-malpas",
    nom: "Le tunnel du Malpas",
    lieu: "Canal du Midi",
    paragraphes: [
      "Creusé au XVIIᵉ siècle sous la direction de Pierre-Paul Riquet, le tunnel du Malpas permet au Canal du Midi de traverser la colline d’Ensérune. C’est une étape incontournable pour les amateurs d’histoire et d’ingénierie.",
      "Sous la voûte, la roche garde les traces du creusement et les reflets de l’eau donnent au passage une atmosphère à part. À la sortie, les berges du canal se prêtent à une jolie balade au soleil couchant.",
    ],
    photos: [
      p("tunnel-du-malpas-canal-du-midi", "Entrée du tunnel du Malpas creusé dans la roche, avec le Canal du Midi", 1536, 1024),
      p("canal-du-midi-coucher-de-soleil-malpas", "Le Canal du Midi au coucher du soleil près du Malpas", 1024, 1536),
    ],
  },
  {
    id: "colombiers",
    nom: "Le village de Colombiers",
    lieu: "Au bord du Canal du Midi",
    paragraphes: [
      "Tout proche du restaurant, Colombiers déploie son charme méditerranéen le long du canal. Son port, ses bateaux amarrés et ses terrasses en font une escapade paisible et authentique.",
      "Une promenade au port, puis une table à Montady : la journée idéale pour qui cherche la vie locale plutôt que les foules.",
    ],
    photos: [
      p("port-de-colombiers-canal-du-midi", "Le port de Colombiers fleuri, avec ses bateaux sur le Canal du Midi", 1536, 1022),
      p("colombiers-port-vu-du-ciel", "Le port de Colombiers vu du ciel, bateaux amarrés en arc de cercle", 1536, 1154),
      p("village-de-colombiers-vue-aerienne", "Vue aérienne du village de Colombiers et du Canal du Midi", 1536, 1151),
    ],
  },
  {
    id: "canal-du-midi",
    nom: "Le Canal du Midi",
    lieu: "À quelques kilomètres",
    paragraphes: [
      "Chef-d’œuvre du XVIIᵉ siècle inscrit au patrimoine mondial de l’UNESCO, le Canal du Midi relie la Méditerranée à l’Atlantique à travers des paysages de vignes, d’écluses et de villages.",
      "Ses berges ombragées de platanes se parcourent à pied ou à vélo, en amoureux ou en famille. Une belle façon de se mettre en appétit avant le repas, ou de le prolonger.",
    ],
    photos: [
      p("peniche-canal-du-midi-berges-ombragees", "Une péniche sur le Canal du Midi, sous les platanes", 1600, 1027),
      p("canal-du-midi-platanes", "Les platanes qui bordent le Canal du Midi", 800, 1067),
      p("canal-du-midi-bateaux-amarres", "Bateaux amarrés le long du Canal du Midi, avec un village en arrière-plan", 1024, 693),
    ],
  },
  {
    id: "ecluses-de-fonseranes",
    nom: "Les neuf écluses de Fonseranes",
    lieu: "Béziers",
    paragraphes: [
      "Aux portes de Béziers, cet escalier de neuf écluses est l’un des ouvrages les plus spectaculaires du Canal du Midi. On y regarde monter et descendre les péniches, bassin après bassin.",
      "Le bruit de l’eau, le ballet des bateaux et les explications des éclusiers en font une visite aussi apaisante qu’instructive, pour petits et grands.",
    ],
    photos: [
      p("neuf-ecluses-de-fonseranes-beziers-peniche", "Une péniche dans les neuf écluses de Fonseranes à Béziers", 1536, 1024),
      p("escalier-d-ecluses-de-fonseranes", "L’escalier d’écluses de Fonseranes, vu d’en bas", 678, 1024),
    ],
  },
  {
    id: "cathedrale-saint-nazaire",
    nom: "La cathédrale Saint-Nazaire",
    lieu: "Béziers",
    paragraphes: [
      "Dressée au-dessus de l’Orb, la cathédrale Saint-Nazaire domine Béziers de sa silhouette fortifiée. Sa nef gothique et son cloître en font une visite culturelle incontournable.",
      "Du haut de sa tour, la vue embrasse toute la ville et la plaine jusqu’à la mer. Il ne reste qu’à venir nous retrouver à Montady pour un moment de dégustation en toute tranquillité.",
    ],
    photos: [
      p("cathedrale-saint-nazaire-beziers-pont-vieux", "La cathédrale Saint-Nazaire de Béziers au-dessus du Pont Vieux et de l’Orb", 1200, 800),
      p("cathedrale-saint-nazaire-beziers-nef", "La nef gothique de la cathédrale Saint-Nazaire", 699, 1024),
      p("cathedrale-saint-nazaire-beziers", "La cathédrale Saint-Nazaire de Béziers et ses tours", 1024, 788),
    ],
  },
];

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Accueil", item: "https://www.latourdemontady.com/" },
        { "@type": "ListItem", position: 2, name: "Découvrir Montady", item: URL_PAGE },
      ],
    },
    {
      "@type": "TouristDestination",
      name: "Montady et ses environs",
      url: URL_PAGE,
      description: "Sites à découvrir autour du Restaurant La Tour à Montady (Hérault).",
      touristType: ["Patrimoine", "Nature", "Gastronomie"],
      includesAttraction: [
        { "@type": "TouristAttraction", name: "Étang asséché de Montady", address: { "@type": "PostalAddress", addressLocality: "Montady", addressCountry: "FR" } },
        ...LIEUX.map((l) => ({
          "@type": "TouristAttraction",
          name: l.nom,
          url: `${URL_PAGE}#${l.id}`,
          image: `https://www.latourdemontady.com${l.photos[0].src}`,
          description: l.paragraphes[0],
        })),
      ],
    },
    {
      "@type": "Restaurant",
      name: MAISON.nom,
      telephone: MAISON.telephoneLien,
      url: "https://www.latourdemontady.com/",
      address: { "@type": "PostalAddress", streetAddress: MAISON.adresse, postalCode: "34310", addressLocality: "Montady", addressCountry: "FR" },
    },
  ],
};

function Galerie({ photos, nom }: { photos: Photo[]; nom: string }) {
  const [principale, ...autres] = photos;
  if (photos.length === 2) {
    return (
      <div className="grid grid-cols-2 gap-3">
        {photos.map((ph) => (
          <figure key={ph.src} className="galet relative aspect-[3/4] overflow-hidden bg-nuit">
            <Image src={ph.src} alt={ph.alt} fill sizes="(min-width: 1024px) 27vw, 50vw" className="object-cover" />
          </figure>
        ))}
        <span className="sr-only">Photos : {nom}</span>
      </div>
    );
  }
  return (
    <div className="grid gap-3">
      <figure className="galet relative aspect-[4/3] overflow-hidden bg-nuit">
        <Image src={principale.src} alt={principale.alt} fill sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" />
      </figure>
      {autres.length > 0 && (
        <div className={`grid gap-3 grid-cols-2`}>
          {autres.map((ph) => (
            <figure key={ph.src} className="galet relative aspect-[4/3] overflow-hidden bg-nuit">
              <Image src={ph.src} alt={ph.alt} fill sizes="(min-width: 1024px) 27vw, 50vw" className="object-cover" />
            </figure>
          ))}
        </div>
      )}
      <span className="sr-only">Photos : {nom}</span>
    </div>
  );
}

export default function PageMontady() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
      <EnTetePage
        surtitre="Avant ou après le repas"
        titre="Découvrir Montady et ses environs"
        intro="Étang millénaire, Canal du Midi, écluses et cathédrale : une journée de patrimoine et de paysages, avec une pause gourmande face à l’étang."
        image="/images/montady/etang-de-montady-vue-aerienne-parcelles-rayonnantes.webp"
        alt="Vue aérienne de l’étang asséché de Montady et de ses parcelles rayonnantes"
      />

      {/* Sommaire */}
      <nav aria-label="Sommaire" className="border-b border-trait bg-papier px-5 py-5 sm:px-8">
        <ul className="mx-auto flex max-w-7xl gap-x-6 gap-y-2 overflow-x-auto whitespace-nowrap text-sm sm:flex-wrap sm:justify-center">
          <li>
            <a href="#etang-de-montady" className="lien-nav text-anthracite">L’étang de Montady</a>
          </li>
          {LIEUX.map((l) => (
            <li key={l.id}>
              <a href={`#${l.id}`} className="lien-nav text-anthracite">
                {l.nom.replace(/^(L’|Le |La |Les )/, "").replace(/^./, (c) => c.toUpperCase())}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* L'étang et le restaurant */}
      <section id="etang-de-montady" className="scroll-mt-28 bg-nuit px-5 py-24 text-creme sm:px-8">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1fr_1.2fr]">
          <Apparition>
            <p className="surtitre text-or">Montady</p>
            <h2 className="titre mt-4 text-4xl sm:text-5xl">L’étang de Montady, vu depuis notre terrasse</h2>
            <p className="mt-6 leading-relaxed text-creme/80">
              Asséché au Moyen Âge, l’étang de Montady est un paysage unique en France : ses fossés de drainage convergent vers le centre et
              découpent les terres en une grande étoile, que l’on admire depuis les hauteurs du village.
            </p>
            <p className="mt-4 leading-relaxed text-creme/80">
              Le Restaurant La Tour est installé au pied de la tour de Montady, face à cette plaine. Sous la pergola de la terrasse, le chef{" "}
              {MAISON.chef} et son équipe vous servent une cuisine de saison qui marie les saveurs du terroir et la créativité.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/reserver" className="btn">
                Réserver une table
              </Link>
              <a href={`tel:${MAISON.telephoneLien}`} className="btn btn-contour text-creme">
                {MAISON.telephone}
              </a>
            </div>
          </Apparition>
          <Apparition delai={120} className="grid gap-3">
            <figure className="relative aspect-video overflow-hidden bg-nuit-profond">
              <video
                className="h-full w-full object-cover"
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                poster="/images/montady/terrasse-restaurant-la-tour-vue-etang-de-montady.webp"
                aria-label="Vue aérienne du Restaurant La Tour et de sa terrasse à Montady"
              >
                <source src="/videos/terrasse-vue-etang-de-montady.mp4" type="video/mp4" />
              </video>
              <figcaption className="sr-only">Le Restaurant La Tour et sa terrasse, filmés depuis le ciel au-dessus de Montady</figcaption>
            </figure>
            <div className="grid grid-cols-2 gap-3">
              <figure className="relative aspect-[4/3] overflow-hidden">
                <Image src="/images/montady/etang-de-montady-fosses-de-drainage-vus-du-ciel.webp" alt="Les fossés de drainage de l’étang de Montady qui convergent vers le centre, vus du ciel" fill sizes="(min-width: 1024px) 27vw, 50vw" className="object-cover" />
              </figure>
              <figure className="relative aspect-[4/3] overflow-hidden">
                <Image src="/images/montady/village-de-montady-et-sa-tour.webp" alt="Le village de Montady et sa tour au coucher du soleil" fill sizes="(min-width: 1024px) 27vw, 50vw" className="object-cover" />
              </figure>
            </div>
          </Apparition>
        </div>
      </section>

      {/* Les lieux */}
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {LIEUX.map((l, i) => (
          <section key={l.id} id={l.id} className="grid scroll-mt-28 items-center gap-10 border-b border-trait py-20 last:border-0 lg:grid-cols-2 lg:gap-16">
            <Apparition className={i % 2 ? "lg:order-2" : ""}>
              <Galerie photos={l.photos} nom={l.nom} />
            </Apparition>
            <Apparition delai={120}>
              <p className="titre text-5xl text-cuivre/40">{String(i + 1).padStart(2, "0")}</p>
              <h2 className="titre mt-3 text-4xl text-nuit sm:text-5xl">{l.nom}</h2>
              <p className="surtitre mt-3 text-cuivre-fonce">{l.lieu}</p>
              {l.paragraphes.map((t) => (
                <p key={t.slice(0, 20)} className="mt-5 leading-relaxed text-anthracite/85">
                  {t}
                </p>
              ))}
            </Apparition>
          </section>
        ))}
      </div>

      <section className="bg-creme-fonce px-5 py-20 text-center sm:px-8">
        <h2 className="titre text-4xl text-nuit sm:text-5xl">Terminez la journée à table, face à l’étang</h2>
        <p className="mx-auto mt-5 max-w-xl text-anthracite/85">
          {MAISON.adresse}, {MAISON.ville}. Réservez en ligne ou au {MAISON.telephone}.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link href="/reserver" className="btn">
            Réserver
          </Link>
          <a href={MAISON.itineraire} target="_blank" rel="noopener" className="btn btn-contour text-nuit">
            Itinéraire
          </a>
        </div>
      </section>
    </main>
  );
}
