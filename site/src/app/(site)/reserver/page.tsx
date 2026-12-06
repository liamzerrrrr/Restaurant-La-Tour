import type { Metadata } from "next";
import Link from "next/link";
import { lireReglagesResa } from "@/lib/resa";
import { aujourdhuiParis } from "@/lib/dates";
import { MAISON } from "@/lib/maison";
import { Reservateur } from "./Reservateur";

export const metadata: Metadata = {
  title: "Réserver une table",
  description: "Réservez votre table au Restaurant La Tour à Montady en quelques secondes : confirmation immédiate par e-mail.",
};
export const dynamic = "force-dynamic";

export default async function PageReserver() {
  const reglages = await lireReglagesResa();

  return (
    <main className="bg-creme">
      <div className="mx-auto max-w-5xl px-5 pb-24 pt-36 sm:px-8 sm:pt-44">
        <p className="surtitre text-cuivre-fonce">Réservation</p>
        <h1 className="titre mt-4 text-5xl text-nuit sm:text-7xl">Votre table à La Tour</h1>
        <p className="mt-5 max-w-xl text-lg text-anthracite/80">
          Confirmation immédiate par e-mail. Pour plus de {reglages.maxCouverts} personnes ou une demande particulière, appelez-nous au{" "}
          <a href={`tel:${MAISON.telephoneLien}`} className="whitespace-nowrap text-cuivre-fonce underline underline-offset-2">
            {MAISON.telephone}
          </a>
          .
        </p>

        {reglages.ouvertEnLigne ? (
          <Reservateur maxCouverts={reglages.maxCouverts} aujourdhui={aujourdhuiParis()} horizonJours={reglages.horizonJours} />
        ) : (
          <div className="mt-12 bg-white p-10 text-center">
            <p className="titre text-3xl text-nuit">La réservation en ligne est momentanément fermée.</p>
            <p className="mt-4">Appelez-nous, nous trouverons une table.</p>
            <a href={`tel:${MAISON.telephoneLien}`} className="btn mt-8">
              {MAISON.telephone}
            </a>
          </div>
        )}

        <p className="mt-10 text-center text-sm text-anthracite/70">
          Envie de faire plaisir ?{" "}
          <Link href="/offrir" className="text-cuivre-fonce underline underline-offset-2">
            Offrez une carte cadeau
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
