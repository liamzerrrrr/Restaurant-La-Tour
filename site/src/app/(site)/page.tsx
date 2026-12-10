import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BoutonReserver } from "@/components/BoutonReserver";
import { Apparition } from "@/components/Apparition";
import { DefilementMenus } from "@/components/DefilementMenus";
import { VideoPresentation } from "@/components/VideoPresentation";
import VideoFondAccueil from "@/components/VideoFondAccueil";
import { Ornement } from "@/components/Signature";
import { FOIE_GRAS_ACCUEIL, HORAIRES, MAISON, RESERVATION_EN_LIGNE } from "@/lib/maison";
import { MENUS, MIDI, prix } from "@/contenu/carte";
import { ouvertureDuJour, phraseOuverture } from "@/lib/ouverture";

export const metadata: Metadata = {
  title: { absolute: "Restaurant La Tour — Montady, face à l’étang | Cuisine de saison près de Béziers" },
  description:
    "Restaurant La Tour à Montady : cuisine de saison du chef Tony Mattu, terrasse panoramique face à l’étang, à dix minutes de Béziers. Réservations au 04 67 90 50 73.",
};

// L'accroche « ouvert aujourd'hui » change chaque jour.
export const revalidate = 3600;

const AVIS = [
  { texte: "Des classiques, avec une petite touche inattendue à chaque fois, et une présentation soignée.", auteur: "Jacques A." },
  { texte: "La terrasse est agréable et calme. Le personnel est jeune, dévoué et à l’écoute.", auteur: "Gérard S." },
  { texte: "Les plats sont délicieux et le service très agréable et efficace. À refaire rapidement.", auteur: "William L." },
];

export default function Accueil() {
  const ouverture = ouvertureDuJour();
  const menus = MENUS.filter((m) => m.nom !== "Menu enfant");

  return (
    <main>
      {/* ------------------------------------------------------------ Ouverture (hero du site d'août) */}
      <section className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-nuit text-creme">
        <div className="absolute inset-0 -z-10">
          <Image
            src="/images/photos/terrasse-panoramique-vue-etang-restaurant-la-tour.webp"
            alt="La terrasse couverte du Restaurant La Tour, tables dressées face à la plaine de Montady"
            fill
            priority
            sizes="100vw"
            className="zoom-lent object-cover"
          />
          <VideoFondAccueil
            poster="/images/photos/fond-accueil-vue-drone-la-tour-montady.webp"
            webm="/videos/restaurant-la-tour-fond-accueil-720p.webm"
            mp4="/videos/restaurant-la-tour-fond-accueil-720p.mp4"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-nuit via-nuit/35 to-nuit/15" aria-hidden />
          <div className="absolute inset-0 bg-gradient-to-r from-nuit/90 via-nuit/45 to-transparent" aria-hidden />
        </div>
        <div className="mx-auto w-full max-w-7xl px-5 pb-28 pt-32 sm:px-8 sm:pb-32">
          <div className="max-w-2xl">
            <p className="surtitre text-or" style={{ animation: "fondu 1s var(--ease-douce) 0.2s both" }}>
              Montady · Occitanie
            </p>
            <h1 className="titre mt-6 text-[clamp(2.75rem,8vw,5.5rem)] !leading-[0.95]" style={{ animation: "fondu 1.1s var(--ease-douce) 0.35s both" }}>
              Une cuisine de saison,
              <span className="block font-light italic text-or">face aux vignes.</span>
            </h1>
            <p className="mt-7 max-w-xl text-base leading-relaxed text-creme/85 sm:text-lg" style={{ animation: "fondu 1.1s var(--ease-douce) 0.55s both" }}>
              Des saveurs authentiques et raffinées, composées à partir de produits locaux et de saison, servies en salle ou en terrasse face au
              grand paysage de l’étang de Montady.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4" style={{ animation: "fondu 1.1s var(--ease-douce) 0.75s both" }}>
              <BoutonReserver />
              {RESERVATION_EN_LIGNE && (
                <a href={`tel:${MAISON.telephoneLien}`} className="btn btn-clair" aria-label={`Appeler le restaurant au ${MAISON.telephone}`}>
                  {MAISON.telephone}
                </a>
              )}
            </div>
            <p className="mt-8 flex items-center gap-3 text-sm text-creme/75" style={{ animation: "fondu 1.1s var(--ease-douce) 0.9s both" }}>
              <span className={`size-2 rounded-full ${ouverture.midi || ouverture.soir ? "bg-[#9db08a]" : "bg-creme/40"}`} aria-hidden />
              {phraseOuverture(ouverture)}
            </p>
          </div>
        </div>
        <a
          href="#la-maison"
          className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 text-creme/60 transition-colors duration-300 hover:text-creme sm:flex"
          aria-label="Découvrir la maison"
        >
          <span className="surtitre text-[0.5625rem]">Découvrir</span>
          <span className="relative block h-12 w-px overflow-hidden bg-creme/25">
            <span className="absolute inset-x-0 top-0 block h-5 bg-or" style={{ animation: "glisse 2.4s var(--ease-douce) infinite" }} />
          </span>
        </a>
      </section>

      {/* ------------------------------------------------------------ La maison */}
      <section id="la-maison" className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-24 sm:px-8 sm:py-32 lg:grid-cols-2 lg:gap-24">
        <Apparition>
          <p className="capitales text-xs text-cuivre-fonce">La maison</p>
          <h2 className="titre mt-5 text-4xl text-nuit sm:text-6xl">
            Le rendez-vous du village, <em className="text-cuivre">et de ceux qui passent par là</em>
          </h2>
          <Ornement className="mt-8 !justify-start" largeur="w-16" />
          <div className="mt-8 max-w-xl space-y-5 text-lg leading-relaxed text-anthracite/90">
            <p>
              Face à l’étang asséché de Montady, au pied de la tour sarrasine, La Tour est l’une des adresses incontournables du village. Le
              bar d’un côté, de l’autre une salle coquette aux tables dressées, où une fresque rappelle la vue.
            </p>
            <p>
              Aux beaux jours comme en hiver, la terrasse panoramique offre l’un des plus beaux points de vue de la région. En cave, les
              meilleures bouteilles du Languedoc attendent votre accord.
            </p>
          </div>
          <Link href="/le-restaurant" className="lien-trait capitales mt-10 inline-block text-xs text-cuivre-fonce">
            Découvrir le restaurant
          </Link>
        </Apparition>
        <Apparition delai={150} className="relative">
          <div className="galet relative aspect-[4/5]">
            <Image src="/images/photos/salle-restaurant-la-tour-montady.webp" alt="La salle du Restaurant La Tour à Montady, ses fauteuils cuivrés et ses suspensions dorées" fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
          </div>
          <div className="absolute -bottom-10 -right-4 hidden w-2/5 border-8 border-creme sm:block">
            <div className="galet relative aspect-square">
              <Image src="/images/photos/salle-et-cave-a-vins-restaurant-la-tour.webp" alt="Tables dressées devant la cave à vins du restaurant" fill sizes="20vw" className="object-cover" />
            </div>
          </div>
        </Apparition>
      </section>

      {/* ------------------------------------------------------------ Foie gras de Noël (saisonnier) */}
      {FOIE_GRAS_ACCUEIL && (
        <section className="bg-creme-fonce">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 sm:px-8 sm:py-24 md:grid-cols-[2fr_3fr] md:gap-16">
            <Apparition className="relative">
              <Link href="/foie-gras" className="relative block aspect-[4/3] overflow-hidden md:aspect-[4/5]" tabIndex={-1} aria-hidden>
                <Image
                  src="/images/foie-gras/ballotines-foie-gras-truffes.webp"
                  alt=""
                  fill
                  sizes="(min-width: 768px) 35vw, 100vw"
                  className="object-cover transition-transform duration-700 hover:scale-[1.03]"
                />
              </Link>
            </Apparition>
            <Apparition delai={120}>
              <p className="surtitre text-cuivre-fonce">À emporter pour les fêtes</p>
              <h2 className="titre mt-4 text-4xl leading-tight text-nuit sm:text-5xl">Le foie gras de Tony, pour votre table de fêtes</h2>
              <Ornement className="mt-6 !justify-start" largeur="w-16" />
              <p className="mt-6 max-w-xl text-lg leading-relaxed">
                Du foie gras de canard du Sud-Ouest, fait maison dans notre cuisine, en version traditionnelle ou à la truffe. Commandez-le en
                ligne, venez le chercher au restaurant et réglez sur place.
              </p>
              <Link href="/foie-gras" className="btn mt-8">
                Commander le foie gras
              </Link>
            </Apparition>
          </div>
        </section>
      )}

      {/* ------------------------------------------------------------ La vidéo */}
      <section className="bg-nuit text-creme">
        <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
          <Apparition className="text-center">
            <p className="capitales text-xs text-creme/50">En vidéo</p>
            <h2 className="titre mt-5 text-4xl sm:text-5xl">La Tour, face à l’étang de Montady</h2>
          </Apparition>
          <Apparition delai={150} className="mt-12">
            <VideoPresentation
              poster="/images/photos/video-presentation-restaurant-la-tour.webp"
              webm="/videos/restaurant-la-tour-montady-presentation-720p.webm"
              mp4="/videos/restaurant-la-tour-montady-presentation-720p.mp4"
              libelle="Vidéo de présentation du Restaurant La Tour à Montady : l’étang, la terrasse et la salle"
            />
          </Apparition>
        </div>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "VideoObject",
              name: "Restaurant La Tour, face à l’étang de Montady",
              description: "Présentation du Restaurant La Tour à Montady : la vue sur l’étang, la terrasse et la salle.",
              thumbnailUrl: "https://latourdemontady.com/images/photos/video-presentation-restaurant-la-tour.webp",
              contentUrl: "https://latourdemontady.com/videos/restaurant-la-tour-montady-presentation-720p.mp4",
              uploadDate: "2026-12-07",
              duration: "PT40S",
            }),
          }}
        />
      </section>

      {/* ------------------------------------------------------------ La cuisine */}
      <section className="bg-nuit-profond text-creme">
        <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
          <div className="grid items-center gap-16 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
            <Apparition>
              <p className="capitales text-xs text-creme/50">La cuisine</p>
              <h2 className="titre mt-5 text-4xl sm:text-6xl">
                Le rythme des saisons, <em className="cuivre-degrade">le goût du fait maison</em>
              </h2>
              <Ornement className="mt-8 !justify-start" largeur="w-16" />
              <p className="mt-8 max-w-md text-lg leading-relaxed text-creme/80">
                {MAISON.chef} compose une carte qui change avec les saisons et met en avant les produits frais de la région. Une cuisine
                française soignée, des classiques revisités d’une touche inattendue.
              </p>
              <p className="mt-5 max-w-md leading-relaxed text-creme/60">
                Tout est préparé sur place : c’est pourquoi nous vous demandons de commander votre dessert avec votre plat.
              </p>
              <Link href="/la-carte" className="btn btn-clair mt-10">
                Voir la carte
              </Link>
            </Apparition>
            <div className="relative mx-auto h-[34rem] w-full max-w-md sm:h-[40rem] lg:max-w-none">
              <Apparition className="absolute right-0 top-0 w-[72%]">
                <div className="galet relative aspect-[4/5]">
                  <Image src="/images/photos/viande-grillee-girolles-restaurant-la-tour.webp" alt="Viande grillée, girolles, courgette et carotte fane, dressée sur assiette noire" fill sizes="(min-width: 1024px) 30vw, 70vw" className="object-cover" />
                </div>
              </Apparition>
              <Apparition delai={200} className="absolute bottom-16 left-0 w-[55%]">
                <div className="galet relative aspect-square">
                  <Image src="/images/photos/poisson-cru-grenade-restaurant-la-tour.webp" alt="Entrée de poisson cru, grains de grenade et émulsion" fill sizes="(min-width: 1024px) 22vw, 55vw" className="object-cover" />
                </div>
              </Apparition>
              <Apparition delai={400} className="absolute bottom-0 right-6 w-[40%]">
                <div className="galet relative aspect-square">
                  <Image src="/images/photos/dressage-lamelles-de-truffe-la-tour.webp" alt="En cuisine, une pensée posée sur des lamelles de truffe" fill sizes="(min-width: 1024px) 16vw, 40vw" className="object-cover" />
                </div>
              </Apparition>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ Les menus */}
      <DefilementMenus
        libelle="Les menus"
        entete={
        <Apparition className="px-5 text-center">
          <p className="capitales text-xs text-creme/50">Les menus</p>
          <h2 className="titre mt-5 text-4xl text-creme sm:text-6xl">Passer à table</h2>
          <Ornement className="mt-6" largeur="w-20" />
        </Apparition>
        }
        pied={
        <p className="mt-8 text-center">
          <Link href="/la-carte#menus" className="lien-trait capitales text-xs text-or-pale">
            Le détail des menus et la carte
          </Link>
        </p>
        }
      >
            {menus.map((m) => (
              <article key={m.nom} className="flex h-full min-h-[21rem] flex-col border border-or/25 bg-nuit-profond/40 p-6 text-center transition-colors duration-500 hover:border-or/60 sm:min-h-[27rem] sm:p-8">
                <p className="capitales text-[0.65rem] text-creme/45">{m.etapes.length} temps</p>
                <h3 className="capitales mt-4 text-lg text-creme">{m.nom}</h3>
                <p className="titre mt-2 text-4xl text-or-pale sm:text-5xl">{prix(m.prix)}</p>
                <Ornement className="mt-4 sm:mt-5" largeur="w-10" />
                <ul className="mt-4 flex-1 space-y-3 sm:mt-6 sm:space-y-4">
                  {m.etapes.slice(0, 3).map((e, j) => (
                    <li key={j} className="titre text-base leading-snug text-creme/85 sm:text-lg">
                      {e.choix.map((c) => c.nom).join(" · ")}
                    </li>
                  ))}
                </ul>
                {m.mention && <p className="mt-4 text-sm italic text-creme/50">{m.mention}</p>}
              </article>
            ))}
            <article className="flex h-full min-h-[21rem] flex-col items-center justify-center border border-dashed border-or/40 p-6 text-center sm:min-h-[27rem] sm:p-8">
              <p className="capitales text-[0.65rem] text-creme/45">{MIDI.titre}</p>
              <p className="titre mt-4 text-3xl text-creme">Le midi en semaine</p>
              <p className="titre mt-3 text-4xl text-or-pale sm:text-5xl">{prix(MIDI.lignes[0].prix)}</p>
              <p className="mt-3 text-creme/60">Entrée, plat et dessert, selon l’ardoise du jour.</p>
            </article>
      </DefilementMenus>

      {/* ------------------------------------------------------------ L'étang */}
      <section className="relative isolate overflow-hidden text-creme">
        <Image src="/images/photos/etang-de-montady-vue-aerienne-etoile.webp" alt="L’étang asséché de Montady et son étoile de parcelles, vu du ciel" fill sizes="100vw" className="-z-20 object-cover" />
        <div className="absolute inset-0 -z-10 bg-nuit-profond/65" aria-hidden />
        <div className="mx-auto max-w-7xl px-5 py-32 sm:px-8 sm:py-44">
          <Apparition className="max-w-2xl">
            <p className="surtitre text-or">La vue</p>
            <h2 className="titre mt-5 text-4xl sm:text-6xl">L’étang de Montady, comme nulle part ailleurs</h2>
            <p className="mt-8 text-lg leading-relaxed text-creme/85">
              Asséché au XIIIᵉ siècle, l’étang dessine depuis une immense étoile de parcelles. Depuis notre terrasse, on le contemple en
              prenant son temps, de l’apéritif au café.
            </p>
            <Link href="/montady" className="lien-trait mt-10 inline-block text-sm uppercase tracking-[0.18em] text-or-pale">
              Que faire autour de Montady
            </Link>
          </Apparition>
        </div>
      </section>

      {/* ------------------------------------------------------------ Avis */}
      <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
        <Apparition className="text-center">
          <p className="surtitre text-cuivre-fonce">Ils en parlent</p>
          <h2 className="titre mt-5 text-4xl text-nuit sm:text-5xl">L’avis de nos clients</h2>
        </Apparition>
        <div className="mt-16 grid gap-12 md:grid-cols-3">
          {AVIS.map((a, i) => (
            <Apparition key={a.auteur} delai={i * 120}>
              <figure className="text-center">
                <span className="titre block text-6xl leading-none text-cuivre" aria-hidden>
                  “
                </span>
                <blockquote className="titre -mt-4 text-2xl italic leading-snug text-nuit">{a.texte}</blockquote>
                <figcaption className="surtitre mt-6 text-anthracite/60">{a.auteur} · Tripadvisor</figcaption>
              </figure>
            </Apparition>
          ))}
        </div>
        <p className="mt-14 text-center">
          <a href={MAISON.reseaux.tripadvisor} target="_blank" rel="noopener noreferrer" className="lien-trait text-sm uppercase tracking-[0.18em] text-cuivre-fonce">
            Tous les avis sur Tripadvisor
          </a>
        </p>
      </section>

      {/* ------------------------------------------------------------ Offrir */}
      <section className="bg-creme-fonce">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 md:grid-cols-[1fr_auto]">
          <Apparition>
            <p className="surtitre text-cuivre-fonce">Le plaisir d’offrir</p>
            <h2 className="titre mt-4 text-4xl text-nuit sm:text-5xl">Offrez un repas à La Tour</h2>
            <p className="mt-5 max-w-xl text-lg leading-relaxed">
              Une carte cadeau du montant de votre choix, envoyée par e-mail en quelques minutes ou le jour que vous voulez.
            </p>
          </Apparition>
          <Link href="/offrir" className="btn">
            Offrir une carte cadeau
          </Link>
        </div>
      </section>

      {/* ------------------------------------------------------------ Infos */}
      <section className="mx-auto grid max-w-7xl gap-14 px-5 py-24 sm:px-8 lg:grid-cols-3">
        <div>
          <p className="surtitre text-cuivre-fonce">Horaires</p>
          <table className="mt-6 w-full text-left text-[0.95rem]">
            <caption className="sr-only">Jours d’ouverture</caption>
            <thead className="sr-only">
              <tr>
                <th>Jour</th>
                <th>Midi</th>
                <th>Soir</th>
              </tr>
            </thead>
            <tbody>
              {HORAIRES.semaine.map((j) => (
                <tr key={j.jour} className={`border-b border-trait ${j.jour === ouverture.jour ? "text-cuivre-fonce" : ""}`}>
                  <th scope="row" className="py-2.5 font-normal">
                    {j.jour}
                  </th>
                  <td className="py-2.5">{j.midi ? "Midi" : <span className="text-anthracite/40">—</span>}</td>
                  <td className="py-2.5 text-right">{j.soir ? "Soir" : <span className="text-anthracite/40">Fermé</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-4 text-sm text-anthracite/70">Bar dès 9 h 30 le matin et à partir de 18 h le soir.</p>
        </div>
        <div>
          <p className="surtitre text-cuivre-fonce">Services</p>
          <dl className="mt-6 space-y-5">
            <div>
              <dt className="titre text-2xl text-nuit">Déjeuner</dt>
              <dd className="mt-1">De 12 h à 13 h 15, dernières commandes.</dd>
            </div>
            <div>
              <dt className="titre text-2xl text-nuit">Dîner</dt>
              <dd className="mt-1">De 19 h 15 à 20 h 30 en hiver, 20 h 45 en été, dernières commandes.</dd>
            </div>
          </dl>
          <p className="mt-6 text-sm text-anthracite/70">
            Pour un service de qualité et le bien-être de l’équipe, merci de respecter l’heure des dernières commandes.
          </p>
        </div>
        <div>
          <p className="surtitre text-cuivre-fonce">Nous trouver</p>
          <address className="titre mt-6 text-2xl not-italic leading-snug text-nuit">
            {MAISON.adresse}
            <br />
            {MAISON.ville}
          </address>
          <a href={`tel:${MAISON.telephoneLien}`} className="mt-4 block text-lg text-cuivre-fonce">
            {MAISON.telephone}
          </a>
          <div className="mt-8 flex flex-wrap gap-3">
            <BoutonReserver libelle="Réserver" libelleTelephone="Appeler pour réserver" />
            <a href={MAISON.itineraire} target="_blank" rel="noopener noreferrer" className="btn btn-contour">
              Itinéraire
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
