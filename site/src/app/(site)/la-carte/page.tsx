import type { Metadata } from "next";
import Link from "next/link";
import { EnTetePage } from "@/components/EnTetePage";
import { Apparition } from "@/components/Apparition";
import { BOISSONS, CARTE, MENUS, MIDI, PICHETS, VINS, VIN_AU_VERRE, prix } from "@/contenu/carte";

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

function Titre({ id, surtitre, titre }: { id: string; surtitre: string; titre: string }) {
  return (
    <Apparition className="mb-14 text-center">
      <p className="surtitre text-cuivre-fonce">{surtitre}</p>
      <h2 id={`titre-${id}`} className="titre mt-4 text-5xl text-nuit sm:text-6xl">
        {titre}
      </h2>
      <span className="filet mx-auto mt-6" aria-hidden />
    </Apparition>
  );
}

function Ligne({ nom, detail, prixTexte, note }: { nom: string; detail?: string; prixTexte: string; note?: string }) {
  return (
    <li className="py-5">
      <div className="flex items-baseline gap-4">
        <span className="titre text-[1.55rem] leading-tight text-nuit">{nom}</span>
        <span className="mb-1.5 flex-1 border-b border-dotted border-anthracite/30" aria-hidden />
        <span className="titre text-2xl text-cuivre-fonce tabular-nums">{prixTexte}</span>
      </div>
      {detail && <p className="mt-1 max-w-xl text-[0.95rem] leading-relaxed text-anthracite/80">{detail}</p>}
      {note && <p className="mt-1 text-sm italic text-anthracite/60">{note}</p>}
    </li>
  );
}

export default function PageCarte() {
  return (
    <main>
      <EnTetePage
        surtitre="Automne · hiver"
        titre="La carte"
        intro="Une cuisine de saison, préparée sur place à partir de produits frais. Les plats évoluent au fil des arrivages."
        image="/images/galerie-2.jpg"
        alt="Un poisson rôti en croûte d’herbes, dans sa nage"
      />

      <nav aria-label="Sections de la carte" className="sticky top-[68px] z-20 border-b border-trait bg-white/95 backdrop-blur">
        <ul className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-3 sm:justify-center sm:px-8">
          {SECTIONS.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} className="block whitespace-nowrap px-4 py-4 text-[0.75rem] uppercase tracking-[0.18em] text-anthracite/80 hover:text-cuivre-fonce">
                {s.libelle}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* La carte */}
      <section id="carte" aria-labelledby="titre-carte" className="scroll-mt-32 px-5 py-24 sm:px-8">
        <Titre id="carte" surtitre="À la carte" titre="Entrées, plats & desserts" />
        <div className="mx-auto max-w-3xl space-y-20">
          {CARTE.map((r) => (
            <Apparition key={r.titre}>
              <h3 className="surtitre text-center text-sm text-cuivre-fonce">{r.titre}</h3>
              <ul className="mt-4 divide-y divide-trait">
                {r.plats.map((p) => (
                  <Ligne key={p.nom} nom={p.nom} detail={p.detail} prixTexte={prix(p.prix)} note={p.note} />
                ))}
              </ul>
              {r.mention && <p className="mt-6 text-center text-sm italic text-anthracite/70">{r.mention}</p>}
            </Apparition>
          ))}
        </div>
      </section>

      {/* Les menus */}
      <section id="menus" aria-labelledby="titre-menus" className="scroll-mt-32 bg-creme px-5 py-24 sm:px-8">
        <Titre id="menus" surtitre="Les menus de La Tour" titre="Menus" />
        <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-2 xl:grid-cols-4">
          {MENUS.map((m, i) => (
            <Apparition key={m.nom} delai={i * 100} className="flex flex-col bg-white p-8">
              <h3 className="titre text-center text-4xl text-nuit">{m.nom}</h3>
              <p className="titre mt-1 text-center text-3xl text-cuivre-fonce">{prix(m.prix)}</p>
              {m.mention && <p className="mt-3 text-center text-sm italic text-anthracite/70">{m.mention}</p>}
              <ol className="mt-8 space-y-6 text-center">
                {m.etapes.map((e, j) => (
                  <li key={j} className="border-t border-trait pt-6 first:border-0 first:pt-0">
                    {e.choix.map((c, k) => (
                      <div key={c.nom}>
                        {k > 0 && <p className="surtitre my-2 text-[0.65rem] text-anthracite/50">ou</p>}
                        <p className="titre text-xl leading-tight text-nuit">{c.nom}</p>
                        {c.detail && <p className="mt-1 text-sm leading-snug text-anthracite/70">{c.detail}</p>}
                        {c.supplement && <p className="mt-1 text-xs text-cuivre-fonce">Supplément {prix(c.supplement)}</p>}
                      </div>
                    ))}
                  </li>
                ))}
              </ol>
            </Apparition>
          ))}
        </div>
      </section>

      {/* Le midi */}
      <section id="midi" aria-labelledby="titre-midi" className="scroll-mt-32 px-5 py-24 sm:px-8">
        <Titre id="midi" surtitre="Uniquement en semaine" titre={MIDI.titre} />
        <Apparition className="mx-auto max-w-3xl">
          <p className="text-center text-lg text-anthracite/80">{MIDI.sousTitre}</p>
          <ul className="mt-8 divide-y divide-trait">
            {MIDI.lignes.map((l) => (
              <Ligne key={l.nom} nom={l.nom} prixTexte={prix(l.prix)} />
            ))}
          </ul>
        </Apparition>
      </section>

      {/* Les vins */}
      <section id="vins" aria-labelledby="titre-vins" className="scroll-mt-32 bg-nuit px-5 py-24 text-white sm:px-8">
        <Apparition className="mb-14 text-center">
          <p className="surtitre text-or">La cave</p>
          <h2 id="titre-vins" className="titre mt-4 text-5xl sm:text-6xl">
            La carte des vins
          </h2>
          <span className="filet mx-auto mt-6 !bg-or" aria-hidden />
          <p className="mx-auto mt-8 max-w-xl text-white/75">
            Les plus belles appellations du Languedoc, de Saint-Chinian à La Clape. Prix à la bouteille ; le prix en 50 cl est indiqué quand
            il existe.
          </p>
          <p className="titre mt-6 text-2xl text-or-pale">
            {VIN_AU_VERRE.nom} — {prix(VIN_AU_VERRE.prix)}
          </p>
        </Apparition>

        <div className="mx-auto max-w-5xl space-y-20">
          {VINS.map((c) => (
            <div key={c.couleur}>
              <h3 className="titre border-b border-white/15 pb-4 text-4xl text-or-pale">{c.couleur}</h3>
              <div className="mt-8 grid gap-x-16 gap-y-10 md:grid-cols-2">
                {c.appellations.map((a) => (
                  <Apparition key={a.nom || c.couleur}>
                    {a.nom && <h4 className="surtitre text-or">{a.nom}</h4>}
                    <ul className="mt-3 space-y-5">
                      {a.vins.map((v) => (
                        <li key={v.nom + (v.domaine ?? "")}>
                          <div className="flex items-baseline gap-3">
                            <p className="flex-1">
                              <span className="titre text-xl">{v.nom}</span>
                              {v.domaine && <span className="text-white/60"> · {v.domaine}</span>}
                              {v.mention && <span className="ml-2 text-xs text-white/50">{v.mention}</span>}
                            </p>
                            <p className="titre shrink-0 text-xl tabular-nums text-or-pale">
                              {v.prix50 && <span className="mr-3 text-base text-white/55">50 cl {prix(v.prix50)}</span>}
                              {prix(v.prix)}
                            </p>
                          </div>
                          {(v.cepages || v.notes) && (
                            <p className="mt-1 text-sm leading-relaxed text-white/60">
                              {v.cepages}
                              {v.cepages && v.notes ? " — " : ""}
                              {v.notes && <em>{v.notes}</em>}
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>
                  </Apparition>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Boissons */}
      <section id="boissons" aria-labelledby="titre-boissons" className="scroll-mt-32 px-5 py-24 sm:px-8">
        <Titre id="boissons" surtitre="Du comptoir à la table" titre="Les boissons" />
        <div className="mx-auto grid max-w-6xl gap-x-16 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
          {BOISSONS.map((b) => (
            <Apparition key={b.titre}>
              <h3 className="surtitre text-cuivre-fonce">{b.titre}</h3>
              <ul className="mt-4 space-y-3">
                {b.lignes.map((l) => (
                  <li key={l.nom}>
                    <div className="flex items-baseline gap-3">
                      <span className="text-nuit">{l.nom}</span>
                      <span className="mb-1 flex-1 border-b border-dotted border-anthracite/25" aria-hidden />
                      <span className="tabular-nums text-cuivre-fonce">{prix(l.prix)}</span>
                    </div>
                    {l.detail && <p className="text-sm text-anthracite/60">{l.detail}</p>}
                  </li>
                ))}
              </ul>
            </Apparition>
          ))}
          <Apparition>
            <h3 className="surtitre text-cuivre-fonce">Pichets</h3>
            <p className="mt-4 text-nuit">{PICHETS.nom}</p>
            <ul className="mt-3 space-y-3">
              {PICHETS.formats.map((f) => (
                <li key={f.contenance} className="flex items-baseline gap-3">
                  <span>{f.contenance}</span>
                  <span className="mb-1 flex-1 border-b border-dotted border-anthracite/25" aria-hidden />
                  <span className="tabular-nums text-cuivre-fonce">{prix(f.prix)}</span>
                </li>
              ))}
            </ul>
          </Apparition>
        </div>
      </section>

      <section className="bg-creme px-5 py-20 text-center sm:px-8">
        <h2 className="titre text-4xl text-nuit sm:text-5xl">Une envie ? Réservez votre table</h2>
        <p className="mt-4 text-anthracite/80">Prix nets, service compris. La carte peut évoluer selon les arrivages.</p>
        <Link href="/reserver" className="btn mt-8">
          Réserver
        </Link>
      </section>
    </main>
  );
}
