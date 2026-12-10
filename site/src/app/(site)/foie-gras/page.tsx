import type { Metadata } from "next";
import Image from "next/image";
import { EnTetePage } from "@/components/EnTetePage";
import { DefilementMenus } from "@/components/DefilementMenus";
import { Ornement } from "@/components/Signature";
import { FOIES_GRAS, POIDS, disponibilites, lireReglagesCommandes } from "@/lib/foie-gras";
import { MAISON } from "@/lib/maison";
import { FormulaireFoieGras } from "./FormulaireFoieGras";

export const metadata: Metadata = {
  title: "Foie gras de Noël à emporter",
  description:
    "Foie gras de canard du Sud-Ouest fait maison par le chef du Restaurant La Tour, à Montady : traditionnelle ou à la truffe. Commandez en ligne, retirez et réglez au restaurant.",
};

// Prix, stock et jours de retrait se règlent dans l'espace équipe : on les relit à chaque visite.
export const dynamic = "force-dynamic";

export default async function PageFoieGras() {
  const [reglages, dispo] = await Promise.all([lireReglagesCommandes(), disponibilites()]);
  const ouvert = reglages.ouvertes && dispo.jours.length > 0;
  const produits = [
    { cle: "tradition" as const, ...FOIES_GRAS.tradition, prix: reglages.prixTradition, reste: dispo.stock.tradition, image: "/images/foie-gras/ballotines-foie-gras-tranchees.webp", alt: "Foie gras La Tour tranché, pain grillé, gros sel et poivre" },
    { cle: "truffe" as const, ...FOIES_GRAS.truffe, prix: reglages.prixTruffe, reste: dispo.stock.truffe, image: "/images/foie-gras/ballotines-foie-gras-truffes.webp", alt: "Foies gras La Tour sous leur bande dorée, entourés de truffes noires" },
  ];

  return (
    <main>
      <EnTetePage
        surtitre="À emporter pour les fêtes"
        titre="Le foie gras de Noël de La Tour"
        intro="Du foie gras de canard du Sud-Ouest, fait maison par Tony, en version traditionnelle ou à la truffe. Commandez ici, venez le chercher au restaurant et réglez sur place."
        image="/images/foie-gras/ballotines-foie-gras-tranchees.webp"
        alt="Foie gras du Restaurant La Tour"
      />

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 sm:py-24 lg:grid-cols-2 lg:gap-16">
        <div className="relative aspect-[4/5] overflow-hidden">
          <Image
            src="/images/foie-gras/ballotines-foie-gras-truffes.webp"
            alt="Foies gras du Restaurant La Tour, emballés sous leur bande dorée, entourés de truffes noires"
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        <div>
          <p className="surtitre text-cuivre-fonce">Fait maison à Montady</p>
          <h2 className="titre mt-4 text-4xl leading-tight sm:text-5xl">Le foie gras de Tony, pour votre table de fêtes</h2>
          <Ornement className="mt-6 !justify-start" />
          <div className="mt-6 space-y-4 text-lg leading-relaxed">
            <p>
              Chaque année, les fêtes ont un goût de foie gras. Cette fois, c’est celui de La Tour qui s’invite chez vous : du foie gras de
              canard du Sud-Ouest, préparé par Tony dans la cuisine du restaurant, comme les plats qu’il vous sert à table.
            </p>
            <p>
              Deux recettes au choix : la traditionnelle, pour le goût du produit tout simplement, et la version à la truffe, pour une
              occasion à part. Chaque foie gras pèse {POIDS} et arrive emballé, prêt à être tranché et partagé.
            </p>
          </div>
          <ul className="mt-8 grid gap-3 text-[0.95rem] sm:grid-cols-3">
            <li className="border-t border-trait pt-3">
              <span className="capitales block text-[0.65rem] text-anthracite/55">Origine</span>
              Canard du Sud-Ouest
            </li>
            <li className="border-t border-trait pt-3">
              <span className="capitales block text-[0.65rem] text-anthracite/55">Préparation</span>
              Faite maison par Tony
            </li>
            <li className="border-t border-trait pt-3">
              <span className="capitales block text-[0.65rem] text-anthracite/55">Retrait</span>
              Au restaurant, paiement sur place
            </li>
          </ul>
        </div>
      </section>

      <DefilementMenus
        libelle="Nos foies gras"
        largeurCarte={24}
        largeurMobile="w-[84%] sm:w-[24rem]"
        entete={
          <div className="px-5 text-center">
            <p className="capitales text-xs text-creme/50">Nos foies gras</p>
            <h2 className="titre mt-5 text-4xl text-creme sm:text-6xl">Deux recettes</h2>
            <Ornement className="mt-6" largeur="w-20" />
          </div>
        }
      >
        {produits.map((p) => (
          <article key={p.cle} className="flex h-full flex-col border border-or/25 bg-nuit-profond/40">
            <div className="relative aspect-[2/1] overflow-hidden sm:aspect-[16/10]">
              <Image src={p.image} alt={p.alt} fill sizes="(min-width: 640px) 24rem, 86vw" className="object-cover" />
            </div>
            <div className="flex flex-1 flex-col p-4 text-center sm:p-6">
              <p className="capitales text-[0.65rem] text-creme/45">{POIDS} · fait maison</p>
              <h3 className="titre mt-2 text-2xl text-creme sm:text-3xl">{p.nom}</h3>
              <p className="titre mt-1 text-3xl text-or-pale sm:text-4xl">{p.prix} €</p>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-creme/70">{p.texte}</p>
              {p.reste !== null && p.reste <= 10 && (
                <p className="mt-2 text-sm text-or">{p.reste === 0 ? "Épuisée" : `Plus que ${p.reste} disponible${p.reste > 1 ? "s" : ""}`}</p>
              )}
              {ouvert && p.reste !== 0 && (
                <a href="#commander" className="lien-trait capitales mt-4 text-xs text-or-pale">
                  Commander
                </a>
              )}
            </div>
          </article>
        ))}
      </DefilementMenus>

      <section id="commander" className="scroll-mt-24 bg-creme-fonce">
        <div className="mx-auto max-w-3xl px-5 py-14 sm:py-20">
          <p className="surtitre text-cuivre-fonce">Commander</p>
          <h2 className="titre mt-3 text-4xl sm:text-5xl">Réservez votre foie gras</h2>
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
          <p className="mt-2">Choisissez votre foie gras et le jour où vous passez les prendre. Vous recevez aussitôt un e-mail de confirmation.</p>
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
