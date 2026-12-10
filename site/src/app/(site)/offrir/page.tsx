import type { Metadata } from "next";
import Image from "next/image";
import { FormulaireOffrir } from "./FormulaireOffrir";
import { ChoixBons } from "./ChoixBons";
import { Enveloppe } from "./Enveloppe";
import { lireReglages } from "@/lib/reglages";
import { aujourdhuiParis } from "@/lib/dates";
import { MAISON } from "@/lib/maison";

export const metadata: Metadata = {
  title: "Bon cadeau",
  description:
    "Offrez un repas au Restaurant La Tour, à Montady : carte cadeau du montant de votre choix, envoyée par e-mail en quelques minutes, valable 12 mois.",
};

// Les réglages (montants, raccourcis) changent depuis le back-office : on les relit.
export const dynamic = "force-dynamic";

export default async function PageOffrir({ searchParams }: { searchParams: Promise<{ paiement?: string; montant?: string }> }) {
  const reglages = await lireReglages();
  const { paiement, montant } = await searchParams;
  // Montant choisi sur une des cartes : chiffres seulement, dans les bornes.
  const choisi = Number((montant ?? "").replace(",", "."));
  const montantInitial =
    Number.isFinite(choisi) && choisi >= reglages.montantMinEuros && choisi <= reglages.montantMaxEuros ? String(Math.round(choisi)) : "";
  const validite = reglages.dureeValiditeMois === 12 ? "1 an" : `${reglages.dureeValiditeMois} mois`;

  return (
    <>
      <main>
        <section className="relative isolate overflow-hidden bg-nuit text-creme">
          <Image
            src="/images/photos/table-dressee-terrasse-restaurant-la-tour.webp"
            alt="Table dressée sur la terrasse du Restaurant La Tour, face à l’étang de Montady"
            fill
            priority
            sizes="100vw"
            className="-z-10 object-cover opacity-45"
          />
          <div className="mx-auto max-w-6xl px-5 pb-16 pt-36 text-center sm:pb-24 sm:pt-44">
            <p className="surtitre text-creme/80">Bon cadeau</p>
            <h1 className="titre mx-auto mt-4 max-w-3xl text-5xl sm:text-7xl">Offrez un repas face à l’étang de Montady</h1>
            <p className="titre mx-auto mt-8 max-w-2xl text-2xl italic leading-snug text-creme/90 sm:text-[1.7rem]">
              Il y a des cadeaux qu’on range, et d’autres qu’on savoure. Offrir La Tour, c’est offrir une table face à l’étang de Montady,
              et le plaisir de choisir son moment.
            </p>
            <p className="capitales mx-auto mt-8 max-w-3xl text-[0.7rem] leading-loose text-creme/60">
              Montant libre · Envoyée par e-mail en quelques minutes · Valable{" "}
              {reglages.dureeValiditeMois === 12 ? "un an" : `${reglages.dureeValiditeMois} mois`}
            </p>
          </div>
        </section>

        {reglages.ventesOuvertes && (
          <ChoixBons minEuros={reglages.montantMinEuros} maxEuros={reglages.montantMaxEuros} validite={validite} />
        )}

        <Enveloppe />

        <section id="formulaire" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-12 sm:py-16">
          {paiement === "annule" && (
            <p role="status" className="mb-8 border-l-2 border-cuivre bg-creme-fonce px-4 py-3">
              Le paiement a été interrompu, rien n’a été débité. Vous pouvez reprendre votre commande ci-dessous.
            </p>
          )}

          {reglages.ventesOuvertes ? (
            <FormulaireOffrir
              minEuros={reglages.montantMinEuros}
              maxEuros={reglages.montantMaxEuros}
              key={montantInitial}
              montantInitial={montantInitial}
              dureeValiditeMois={reglages.dureeValiditeMois}
              aujourdhui={aujourdhuiParis()}
            />
          ) : (
            <p className="text-lg">La vente en ligne est momentanément fermée. Appelez-nous au {MAISON.telephone} pour offrir une carte.</p>
          )}
        </section>

        <section className="bg-creme-fonce">
          <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:grid-cols-3">
            <div>
              <p className="surtitre text-cuivre-fonce">1. Vous choisissez</p>
              <p className="mt-2">Le montant, un message, et à qui l’envoyer : à vous, ou directement à la personne, le jour de votre choix.</p>
            </div>
            <div>
              <p className="surtitre text-cuivre-fonce">2. Elle la reçoit</p>
              <p className="mt-2">Une carte en PDF, à imprimer ou à garder sur son téléphone, avec son code personnel.</p>
            </div>
            <div>
              <p className="surtitre text-cuivre-fonce">3. Elle en profite</p>
              <p className="mt-2">Elle réserve sa table et présente la carte en fin de repas. Le montant est déduit de l’addition.</p>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
