import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Apparition } from "@/components/Apparition";
import { DefilementMenus } from "@/components/DefilementMenus";
import { Ornement, TitreRubrique } from "@/components/Signature";
import { BOISSONS, CARTE, MENUS, MIDI, PICHETS, VIN_AU_VERRE, prix } from "@/contenu/carte";
import { OngletsVins } from "./OngletsVins";

export const metadata: Metadata = {
  title: "La carte, les menus et les vins",
  description:
    "La carte de saison du Restaurant La Tour à Montady : entrées, plats, desserts faits maison, menus de 35,90 € à 69 €, formule du midi et carte des vins du Languedoc.",
};

const SECTIONS = [
  { id: "carte", libelle: "La carte" },
  { id: "menus", libelle: "Les menus" },
  { id: "midi", libelle: "Le midi" },
  { id: "vins", libelle: "Les vins" },
  { id: "boissons", libelle: "Boissons" },
];

// Une photo par rubrique, en galets superposés comme sur la carte papier.
const PHOTOS: Record<string, { src: string; alt: string }[]> = {
  "Les entrées": [
    { src: "/images/photos/poisson-cru-grenade-restaurant-la-tour.webp", alt: "Entrée de poisson cru, grains de grenade et émulsion" },
    { src: "/images/photos/poisson-cru-oignon-rouge-restaurant-la-tour.webp", alt: "Poisson cru mariné, oignon rouge et tuile croustillante" },
  ],
  "Les plats": [
    { src: "/images/photos/viande-grillee-girolles-restaurant-la-tour.webp", alt: "Viande grillée, girolles et légumes croquants" },
    { src: "/images/photos/poisson-croute-d-herbes-restaurant-la-tour.webp", alt: "Un poisson rôti en croûte d’herbes, dans sa nage" },
  ],
  "Fromages et desserts": [{ src: "/images/photos/dessert-fruits-chantilly-restaurant-la-tour.webp", alt: "Dessert de fruits frais, chantilly et coulis rouge" }],
};

function Plat({ nom, detail, prixTexte, note }: { nom: string; detail?: string; prixTexte: string; note?: string }) {
  return (
    <li className="group py-5">
      <div className="puce flex items-baseline gap-4">
        <span className="titre text-xl text-creme transition-colors group-hover:text-or sm:text-2xl">{nom}</span>
        <span className="mb-1 flex-1 border-b border-dotted border-creme/15" aria-hidden />
        <span className="whitespace-nowrap tabular-nums text-or-pale">{prixTexte}</span>
      </div>
      {detail && <p className="mt-1.5 max-w-lg pl-[1.4rem] text-[0.95rem] leading-relaxed text-creme/60">{detail}</p>}
      {note && <p className="mt-1 pl-[1.4rem] text-sm italic text-or/80">{note}</p>}
    </li>
  );
}

export default function PageCarte() {
  return (
    <main className="bg-nuit-profond text-creme">
      {/* Ouverture */}
      <section className="relative overflow-hidden px-5 pb-16 pt-40 text-center sm:pt-48">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[70%] bg-[radial-gradient(ellipse_at_top,rgb(180_124_81/0.18),transparent_60%)]" aria-hidden />
        <p className="capitales text-xs text-creme/50">Automne · Hiver</p>
        <h1 className="titre text-creme mt-6 text-5xl sm:text-8xl">La carte</h1>
        <Ornement className="mt-8" />
        <p className="mx-auto mt-8 max-w-lg text-lg leading-relaxed text-creme/65">
          Une cuisine de saison, préparée sur place à partir de produits frais. Les plats évoluent au fil des arrivages.
        </p>
      </section>

      <nav aria-label="Sections de la carte" className="sticky top-[60px] z-20 border-y border-creme/10 bg-nuit-profond/90 backdrop-blur">
        <ul className="sans-barre mx-auto flex max-w-7xl gap-1 overflow-x-auto px-3 sm:justify-center sm:px-8">
          {SECTIONS.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} className="capitales block whitespace-nowrap px-4 py-4 text-[0.68rem] text-creme/60 transition-colors hover:text-or-pale">
                {s.libelle}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* À la carte : liste à gauche, galets photo à droite qui restent en vue */}
      <section id="carte" aria-label="À la carte" className="scroll-mt-32">
        {CARTE.map((r, i) => (
          <div key={r.titre} className="mx-auto grid max-w-6xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[1.3fr_1fr] lg:gap-20">
            <Apparition>
              <TitreRubrique>{r.titre}</TitreRubrique>
              {(PHOTOS[r.titre] ?? []).length > 0 && (
                <div className="sans-barre -mx-5 mt-6 flex gap-3 overflow-x-auto px-5 lg:hidden">
                  {(PHOTOS[r.titre] ?? []).map((ph) => (
                    <div key={ph.src} className="galet relative aspect-[4/3] w-[70%] shrink-0 !rounded-[1.75rem]">
                      <Image src={ph.src} alt={ph.alt} fill sizes="70vw" className="object-cover" />
                    </div>
                  ))}
                </div>
              )}
              <ul className="mt-6 divide-y divide-creme/[0.07]">
                {r.plats.map((p) => (
                  <Plat key={p.nom} nom={p.nom} detail={p.detail} prixTexte={prix(p.prix)} note={p.note} />
                ))}
              </ul>
              {r.mention && <p className="mt-6 text-sm italic text-creme/50">{r.mention}</p>}
            </Apparition>
            <div className="hidden lg:block">
              <div className="sticky top-40 space-y-[-3rem]">
                {(PHOTOS[r.titre] ?? []).map((ph, j) => (
                  <Apparition key={ph.src} delai={j * 200} className={`relative ${j % 2 ? "ml-16" : "mr-16"}`}>
                    <div className={`galet relative ${i === 2 ? "aspect-[4/3]" : "aspect-[5/4]"}`} style={{ zIndex: 10 - j }}>
                      <Image src={ph.src} alt={ph.alt} fill sizes="35vw" className="object-cover" />
                    </div>
                  </Apparition>
                ))}
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Les menus : défilement horizontal au scroll sur ordinateur, carrousel au doigt sur mobile */}
      <DefilementMenus
        id="menus"
        libelle="Les menus"
        classeSection="scroll-mt-32 border-t border-creme/10"
        largeurCarte={30}
        hautEpingle="pt-28 lg:pt-[5.5rem]"
        largeurMobile="w-[84%] sm:w-[23rem]"
        entete={
        <Apparition className="px-5 text-center">
          <p className="capitales text-xs text-creme/50">Les menus de La Tour</p>
          <h2 id="titre-menus" className="titre text-creme mt-5 text-4xl sm:text-6xl">
            Menus
          </h2>
          <Ornement className="mt-6" largeur="w-24" />
        </Apparition>
        }
      >
            {MENUS.map((m) => (
              <article key={m.nom} className="flex h-full min-h-[30rem] flex-col border border-or/25 bg-nuit-profond/40 p-7">
                <h3 className="titre text-center text-3xl text-creme">{m.nom}</h3>
                <p className="titre mt-2 text-center text-4xl text-or-pale">{prix(m.prix)}</p>
                <Ornement className="mt-4" largeur="w-10" />
                {m.mention && <p className="mt-4 text-center text-sm italic text-creme/55">{m.mention}</p>}
                <ol className="mt-5 flex-1 space-y-4 text-center">
                  {m.etapes.map((e, j) => (
                    <li key={j}>
                      {e.choix.map((c, k) => (
                        <div key={c.nom} className={k > 0 ? "mt-1.5" : undefined}>
                          <p className="titre text-xl leading-tight text-creme">
                            {k > 0 && <span className="mr-1.5 text-base italic text-or/70">ou</span>}
                            {c.nom}
                          </p>
                          {c.detail && <p className="mt-0.5 text-[0.8rem] leading-snug text-creme/50">{c.detail}</p>}
                          {c.supplement && <p className="mt-0.5 text-xs text-or">Supplément {prix(c.supplement)}</p>}
                        </div>
                      ))}
                    </li>
                  ))}
                </ol>
              </article>
            ))}
      </DefilementMenus>

      {/* Le midi : une ardoise */}
      <section id="midi" aria-labelledby="titre-midi" className="scroll-mt-32 px-5 py-24 sm:px-8">
        <Apparition className="mx-auto max-w-3xl border border-or/30 bg-nuit-profond px-6 py-12 text-center shadow-2xl sm:px-14">
          <p className="capitales text-xs text-creme/50">Au déjeuner, en semaine</p>
          <h2 id="titre-midi" className="titre text-creme mt-4 text-3xl sm:text-5xl">
            {MIDI.titre}
          </h2>
          <Ornement className="mt-5" largeur="w-16" />
          <p className="titre mt-6 text-xl italic text-creme/70">Les plats du jour sont à l’ardoise</p>
          <ul className="mx-auto mt-8 max-w-xl text-left">
            {MIDI.lignes.map((l) => (
              <li key={l.nom} className="flex items-baseline gap-4 py-3">
                <span className="puce text-creme/90">{l.nom}</span>
                <span className="mb-1 flex-1 border-b border-dotted border-creme/15" aria-hidden />
                <span className="whitespace-nowrap tabular-nums text-or-pale">{prix(l.prix)}</span>
              </li>
            ))}
          </ul>
        </Apparition>
      </section>

      {/* Les vins */}
      <section id="vins" aria-labelledby="titre-vins" className="scroll-mt-32 border-t border-creme/10 bg-nuit px-5 py-24 sm:px-8">
        <Apparition className="text-center">
          <p className="capitales text-xs text-creme/50">La cave</p>
          <h2 id="titre-vins" className="titre text-creme mt-5 text-4xl sm:text-6xl">
            Les vins
          </h2>
          <Ornement className="mt-6" largeur="w-24" />
          <p className="mx-auto mt-8 max-w-xl text-creme/60">
            Les plus belles appellations du Languedoc, de Saint-Chinian à La Clape. Prix à la bouteille.
          </p>
          <p className="titre mt-4 text-2xl italic text-or-pale">
            {VIN_AU_VERRE.nom} — {prix(VIN_AU_VERRE.prix)}
          </p>
        </Apparition>
        <div className="mx-auto mt-12 max-w-5xl">
          <OngletsVins />
        </div>
      </section>

      {/* Boissons */}
      <section id="boissons" aria-labelledby="titre-boissons" className="scroll-mt-32 px-5 py-24 sm:px-8">
        <Apparition className="text-center">
          <h2 id="titre-boissons" className="titre text-creme text-3xl sm:text-5xl">
            Les boissons
          </h2>
          <Ornement className="mt-6" largeur="w-20" />
        </Apparition>
        <div className="mx-auto mt-14 grid max-w-6xl gap-x-16 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {BOISSONS.map((b) => (
            <Apparition key={b.titre}>
              <p className="capitales text-xs text-or">{b.titre}</p>
              <ul className="mt-4 space-y-3">
                {b.lignes.map((l) => (
                  <li key={l.nom}>
                    <div className="flex items-baseline gap-3">
                      <span className="text-creme/90">{l.nom}</span>
                      <span className="mb-1 flex-1 border-b border-dotted border-creme/10" aria-hidden />
                      <span className="whitespace-nowrap tabular-nums text-or-pale">{prix(l.prix)}</span>
                    </div>
                    {l.detail && <p className="text-sm text-creme/45">{l.detail}</p>}
                  </li>
                ))}
              </ul>
            </Apparition>
          ))}
          <Apparition>
            <p className="capitales text-xs text-or">Pichets</p>
            <p className="mt-4 text-creme/90">{PICHETS.nom}</p>
            <ul className="mt-3 space-y-3">
              {PICHETS.formats.map((f) => (
                <li key={f.contenance} className="flex items-baseline gap-3">
                  <span className="text-creme/90">{f.contenance}</span>
                  <span className="mb-1 flex-1 border-b border-dotted border-creme/10" aria-hidden />
                  <span className="tabular-nums text-or-pale">{prix(f.prix)}</span>
                </li>
              ))}
            </ul>
          </Apparition>
        </div>
      </section>

      <section className="relative isolate overflow-hidden px-5 py-28 text-center sm:px-8">
        <Image src="/images/photos/salle-et-cave-a-vins-restaurant-la-tour.webp" alt="" fill sizes="100vw" className="-z-20 object-cover opacity-30" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-nuit-profond via-nuit-profond/70 to-nuit-profond" aria-hidden />
        <h2 className="titre text-creme text-3xl sm:text-5xl">Une envie ?</h2>
        <p className="mt-5 text-creme/70">Prix nets, service compris. La carte peut évoluer selon les arrivages.</p>
        <Link href="/reserver" className="btn mt-10">
          Réserver une table
        </Link>
      </section>
    </main>
  );
}
