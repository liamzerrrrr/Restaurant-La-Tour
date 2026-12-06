import type { Metadata } from "next";
import Image from "next/image";
import { EnTete } from "@/components/EnTete";
import { PiedDePage } from "@/components/PiedDePage";
import { FormulaireOffrir } from "./FormulaireOffrir";
import { lireReglages } from "@/lib/reglages";
import { aujourdhuiParis } from "@/lib/dates";
import { MAISON } from "@/lib/maison";

export const metadata: Metadata = {
  title: "Offrir une carte cadeau",
  description:
    "Offrez un repas au Restaurant La Tour, à Montady : carte cadeau du montant de votre choix, envoyée par e-mail en quelques minutes, valable 12 mois.",
};

// Les réglages (montants, raccourcis) changent depuis le back-office : on les relit.
export const dynamic = "force-dynamic";

export default async function PageOffrir({ searchParams }: { searchParams: Promise<{ paiement?: string }> }) {
  const reglages = await lireReglages();
  const { paiement } = await searchParams;

  return (
    <>
      <EnTete />
      <main>
        <section className="relative isolate overflow-hidden bg-nuit text-white">
          <Image
            src="/images/terrasse.jpg"
            alt="Table dressée sur la terrasse du Restaurant La Tour, face à l’étang de Montady"
            fill
            priority
            sizes="100vw"
            className="-z-10 object-cover opacity-45"
          />
          <div className="mx-auto max-w-6xl px-5 py-16 sm:py-24">
            <p className="surtitre text-white/80">Carte cadeau</p>
            <h1 className="mt-3 max-w-2xl text-4xl leading-tight sm:text-5xl">Offrez un repas face à l’étang de Montady</h1>
            <p className="mt-4 max-w-xl text-lg text-white/85">
              Le montant que vous voulez, une carte envoyée par e-mail en quelques minutes, valable {reglages.dureeValiditeMois} mois sur
              toute la carte.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-12 sm:py-16">
          {paiement === "annule" && (
            <p role="status" className="mb-8 border-l-2 border-cuivre bg-creme px-4 py-3">
              Le paiement a été interrompu, rien n’a été débité. Vous pouvez reprendre votre commande ci-dessous.
            </p>
          )}

          {reglages.ventesOuvertes ? (
            <FormulaireOffrir
              minEuros={reglages.montantMinEuros}
              maxEuros={reglages.montantMaxEuros}
              raccourcis={reglages.raccourcis}
              dureeValiditeMois={reglages.dureeValiditeMois}
              aujourdhui={aujourdhuiParis()}
            />
          ) : (
            <p className="text-lg">La vente en ligne est momentanément fermée. Appelez-nous au {MAISON.telephone} pour offrir une carte.</p>
          )}
        </section>

        <section className="bg-creme">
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
      <PiedDePage />
    </>
  );
}
