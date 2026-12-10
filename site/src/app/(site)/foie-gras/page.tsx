import type { Metadata } from "next";
import Image from "next/image";
import { EnTetePage } from "@/components/EnTetePage";
import { BALLOTINES, POIDS_BALLOTINE, disponibilites, lireReglagesCommandes } from "@/lib/foie-gras";
import { MAISON } from "@/lib/maison";
import { FormulaireFoieGras } from "./FormulaireFoieGras";

export const metadata: Metadata = {
  title: "Foie gras de Noël à emporter",
  description:
    "Ballotines de foie gras de canard du Sud-Ouest faites maison par le chef du Restaurant La Tour, à Montady : traditionnelle ou à la truffe. Commandez en ligne, retirez et réglez au restaurant.",
};

// Prix, stock et jours de retrait se règlent dans l'espace équipe : on les relit à chaque visite.
export const dynamic = "force-dynamic";

export default async function PageFoieGras() {
  const [reglages, dispo] = await Promise.all([lireReglagesCommandes(), disponibilites()]);
  const ouvert = reglages.ouvertes && dispo.jours.length > 0;
  const produits = [
    { cle: "tradition" as const, ...BALLOTINES.tradition, prix: reglages.prixTradition, reste: dispo.stock.tradition, image: "/images/foie-gras/ballotines-foie-gras-tranchees.webp", alt: "Ballotine de foie gras tranchée, pain grillé, gros sel et poivre" },
    { cle: "truffe" as const, ...BALLOTINES.truffe, prix: reglages.prixTruffe, reste: dispo.stock.truffe, image: "/images/foie-gras/ballotines-foie-gras-truffes.webp", alt: "Ballotines de foie gras La Tour sous leur bande dorée, entourées de truffes noires" },
  ];

  return (
    <main>
      <EnTetePage
        surtitre="À emporter pour les fêtes"
        titre="Le foie gras de Noël de La Tour"
        intro="Deux ballotines de foie gras de canard du Sud-Ouest, faites maison par Tony. Commandez ici, venez les chercher au restaurant et réglez sur place."
        image="/images/foie-gras/ballotines-foie-gras-tranchees.webp"
        alt="Ballotines de foie gras du Restaurant La Tour"
      />

      <section className="mx-auto grid max-w-6xl gap-8 px-5 py-14 sm:grid-cols-2 sm:py-20">
        {produits.map((p) => (
          <article key={p.cle} className="bg-white">
            <div className="relative aspect-[4/5] overflow-hidden">
              <Image src={p.image} alt={p.alt} fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover" />
            </div>
            <div className="p-6 sm:p-8">
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="titre text-3xl">{p.nom}</h2>
                <p className="titre shrink-0 text-3xl text-cuivre-fonce">{p.prix} €</p>
              </div>
              <p className="capitales mt-2 text-[0.7rem] text-anthracite/60">{POIDS_BALLOTINE} · fait maison</p>
              <p className="mt-4 leading-relaxed">{p.texte}</p>
              {p.reste !== null && p.reste <= 10 && (
                <p className="mt-3 text-sm text-cuivre-fonce">{p.reste === 0 ? "Épuisée" : `Plus que ${p.reste} disponible${p.reste > 1 ? "s" : ""}`}</p>
              )}
              {ouvert && p.reste !== 0 && (
                <a href="#commander" className="btn btn-contour mt-6 text-cuivre-fonce">
                  Commander
                </a>
              )}
            </div>
          </article>
        ))}
      </section>

      <section id="commander" className="scroll-mt-24 bg-creme-fonce">
        <div className="mx-auto max-w-3xl px-5 py-14 sm:py-20">
          <p className="surtitre text-cuivre-fonce">Commander</p>
          <h2 className="titre mt-3 text-4xl sm:text-5xl">Réservez vos ballotines</h2>
          {ouvert ? (
            <FormulaireFoieGras
              jours={dispo.jours}
              prix={{ tradition: reglages.prixTradition, truffe: reglages.prixTruffe }}
              stock={dispo.stock}
            />
          ) : (
            <p className="mt-6 text-lg">
              Les commandes en ligne sont closes pour le moment. Appelez-nous au{" "}
              <a href={`tel:${MAISON.telephoneLien}`} className="text-cuivre-fonce underline underline-offset-2">
                {MAISON.telephone}
              </a>{" "}
              : nous verrons ensemble ce qu’il reste.
            </p>
          )}
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:grid-cols-3">
        <div>
          <p className="surtitre text-cuivre-fonce">1. Vous commandez</p>
          <p className="mt-2">Choisissez vos ballotines et le jour où vous passez les prendre. Vous recevez aussitôt un e-mail de confirmation.</p>
        </div>
        <div>
          <p className="surtitre text-cuivre-fonce">2. Tony prépare</p>
          <p className="mt-2">Votre foie gras est préparé en cuisine, à Montady, et vous attend au restaurant le jour choisi.</p>
        </div>
        <div>
          <p className="surtitre text-cuivre-fonce">3. Vous retirez</p>
          <p className="mt-2">Passez aux heures d’ouverture, au {MAISON.adresse}. Le règlement se fait sur place, au retrait.</p>
        </div>
      </section>
    </main>
  );
}
