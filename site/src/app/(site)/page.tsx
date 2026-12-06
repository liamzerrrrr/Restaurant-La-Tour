import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Apparition } from "@/components/Apparition";
import { HORAIRES, MAISON } from "@/lib/maison";
import { MENUS, MIDI, prix } from "@/contenu/carte";
import { ouvertureDuJour, phraseOuverture } from "@/lib/ouverture";
import { aujourdhuiParis } from "@/lib/dates";
import { RechercheTable } from "@/components/RechercheTable";

export const metadata: Metadata = {
  title: { absolute: "Restaurant La Tour — Montady, face à l’étang | Cuisine de saison près de Béziers" },
  description:
    "Restaurant La Tour à Montady : cuisine de saison du chef Tony Mattu, terrasse panoramique face à l’étang, à dix minutes de Béziers. Réservez votre table en ligne.",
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
      {/* ------------------------------------------------------------ Ouverture */}
      <section className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-nuit-profond text-white">
        <Image
          src="/images/hero.jpg"
          alt="La terrasse couverte du Restaurant La Tour, avec la vue dégagée sur l’étang de Montady"
          fill
          priority
          sizes="100vw"
          className="zoom-lent -z-20 object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-nuit-profond via-nuit-profond/45 to-nuit-profond/30" aria-hidden />
        <div className="mx-auto w-full max-w-7xl px-5 pb-12 pt-32 sm:px-8 sm:pb-20">
          <p className="surtitre text-or">Montady · Hérault</p>
          <h1 className="titre mt-5 max-w-4xl text-[3.4rem] sm:text-8xl">
            Une table face <em className="whitespace-nowrap text-or-pale">à l’étang</em>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/85">
            La cuisine de saison du chef {MAISON.chef}, au pied de la tour, à dix minutes de Béziers.
          </p>
          <div className="mt-10 max-w-4xl">
            <RechercheTable aujourdhui={aujourdhuiParis()} />
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-white/80">
            <p className="flex items-center gap-3">
              <span className={`size-2 rounded-full ${ouverture.midi || ouverture.soir ? "bg-[#7fc49a]" : "bg-white/40"}`} aria-hidden />
              {phraseOuverture(ouverture)}
            </p>
            <Link href="/la-carte" className="lien-trait uppercase tracking-[0.16em]">
              Découvrir la carte
            </Link>
            <a href={`tel:${MAISON.telephoneLien}`} className="lien-trait">
              {MAISON.telephone}
            </a>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ La maison */}
      <section className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-24 sm:px-8 sm:py-32 lg:grid-cols-2 lg:gap-24">
        <Apparition>
          <p className="surtitre text-cuivre-fonce">La maison</p>
          <h2 className="titre mt-5 text-4xl text-nuit sm:text-6xl">Le rendez-vous du village, et de ceux qui passent par là</h2>
          <span className="filet mt-8" aria-hidden />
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
          <Link href="/le-restaurant" className="lien-trait mt-10 inline-block text-sm uppercase tracking-[0.18em] text-cuivre-fonce">
            Découvrir le restaurant
          </Link>
        </Apparition>
        <Apparition delai={150} className="relative">
          <div className="relative aspect-[4/5] overflow-hidden">
            <Image src="/images/salle.jpg" alt="La salle du restaurant, ses fauteuils cuivrés et ses suspensions dorées" fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
          </div>
          <div className="absolute -bottom-10 -left-6 hidden w-2/5 border-8 border-white shadow-xl sm:block">
            <div className="relative aspect-square">
              <Image src="/images/terrasse.jpg" alt="Une table dressée sur la terrasse, au soleil" fill sizes="20vw" className="object-cover" />
            </div>
          </div>
        </Apparition>
      </section>

      {/* ------------------------------------------------------------ La cuisine */}
      <section className="bg-nuit text-white">
        <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
            <Apparition>
              <p className="surtitre text-or">La cuisine</p>
              <h2 className="titre mt-5 text-4xl sm:text-6xl">Le rythme des saisons, le goût du fait maison</h2>
              <span className="filet mt-8 !bg-or" aria-hidden />
              <p className="mt-8 max-w-md text-lg leading-relaxed text-white/80">
                {MAISON.chef} compose une carte qui change avec les saisons et met en avant les produits frais de la région. Une cuisine
                française soignée, des classiques revisités d’une touche inattendue.
              </p>
              <p className="mt-5 max-w-md leading-relaxed text-white/60">
                Tout est préparé sur place : c’est pourquoi nous vous demandons de commander votre dessert avec votre plat.
              </p>
              <Link href="/la-carte" className="btn btn-clair mt-10">
                Voir la carte
              </Link>
            </Apparition>
            <div className="grid grid-cols-2 gap-4 sm:gap-6">
              <Apparition className="relative row-span-2 aspect-[3/4] overflow-hidden sm:aspect-auto">
                <Image src="/images/galerie-1.jpg" alt="Une assiette dressée par le chef" fill sizes="(min-width: 1024px) 28vw, 50vw" className="object-cover transition-transform duration-[1.6s] hover:scale-105" />
              </Apparition>
              <Apparition delai={120} className="relative aspect-square overflow-hidden">
                <Image src="/images/galerie-4.jpg" alt="Une entrée de poisson cru, assaisonnée d’agrumes" fill sizes="(min-width: 1024px) 28vw, 50vw" className="object-cover transition-transform duration-[1.6s] hover:scale-105" />
              </Apparition>
              <Apparition delai={240} className="relative aspect-square overflow-hidden">
                <Image src="/images/galerie-3.jpg" alt="Un flambage en cuisine" fill sizes="(min-width: 1024px) 28vw, 50vw" className="object-cover transition-transform duration-[1.6s] hover:scale-105" />
              </Apparition>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ Les menus */}
      <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
        <Apparition className="max-w-2xl">
          <p className="surtitre text-cuivre-fonce">Les menus</p>
          <h2 className="titre mt-5 text-4xl text-nuit sm:text-6xl">Trois façons de passer à table</h2>
        </Apparition>
        <div className="mt-16 grid gap-px bg-trait md:grid-cols-3">
          {menus.map((m, i) => (
            <Apparition key={m.nom} delai={i * 120} className="flex h-full flex-col bg-white p-8 sm:p-10">
              <p className="surtitre text-anthracite/60">{m.etapes.length} temps</p>
              <h3 className="titre mt-4 text-4xl text-nuit">{m.nom}</h3>
              <p className="titre mt-2 text-3xl text-cuivre-fonce">{prix(m.prix)}</p>
              <ul className="mt-8 flex-1 space-y-3 text-[0.95rem] leading-snug">
                {m.etapes.slice(0, 2).map((e, j) => (
                  <li key={j} className="border-t border-trait pt-3 first:border-0 first:pt-0">
                    {e.choix.map((c) => c.nom).join(" · ")}
                  </li>
                ))}
                <li className="border-t border-trait pt-3 text-anthracite/60">…</li>
              </ul>
              {m.mention && <p className="mt-6 text-sm italic text-anthracite/70">{m.mention}</p>}
            </Apparition>
          ))}
        </div>
        <Apparition className="mt-10 flex flex-col items-start justify-between gap-6 border border-trait bg-creme p-8 sm:flex-row sm:items-center">
          <div>
            <p className="surtitre text-cuivre-fonce">{MIDI.titre}</p>
            <p className="mt-2 text-lg">
              Au déjeuner en semaine : entrée, plat et dessert pour <strong className="font-normal text-cuivre-fonce">{prix(MIDI.lignes[0].prix)}</strong>, selon l’ardoise.
            </p>
          </div>
          <Link href="/la-carte#menus" className="btn btn-contour shrink-0">
            Le détail des menus
          </Link>
        </Apparition>
      </section>

      {/* ------------------------------------------------------------ L'étang */}
      <section className="relative isolate overflow-hidden text-white">
        <Image src="/images/terrasse.jpg" alt="Une table dressée au soleil sur la terrasse" fill sizes="100vw" className="-z-20 object-cover" />
        <div className="absolute inset-0 -z-10 bg-nuit-profond/65" aria-hidden />
        <div className="mx-auto max-w-7xl px-5 py-32 sm:px-8 sm:py-44">
          <Apparition className="max-w-2xl">
            <p className="surtitre text-or">La vue</p>
            <h2 className="titre mt-5 text-4xl sm:text-6xl">L’étang de Montady, comme nulle part ailleurs</h2>
            <p className="mt-8 text-lg leading-relaxed text-white/85">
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
      <section className="bg-creme">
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
            <Link href="/reserver" className="btn">
              Réserver
            </Link>
            <a href={MAISON.itineraire} target="_blank" rel="noopener noreferrer" className="btn btn-contour">
              Itinéraire
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
