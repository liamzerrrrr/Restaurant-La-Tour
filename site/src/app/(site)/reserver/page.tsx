import type { Metadata } from "next";
import Link from "next/link";
import { lireReglagesResa } from "@/lib/resa";
import { aujourdhuiParis } from "@/lib/dates";
import { MAISON, RESERVATION_EN_LIGNE } from "@/lib/maison";
import { Reservateur } from "./Reservateur";

export const metadata: Metadata = {
  title: "Réserver une table",
  description: "Réservez votre table au Restaurant La Tour à Montady en quelques secondes : confirmation immédiate par e-mail.",
};
export const dynamic = "force-dynamic";

export default async function PageReserver({ searchParams }: { searchParams: Promise<{ couverts?: string; jour?: string; service?: string }> }) {
  const reglages = await lireReglagesResa();
  const q = await searchParams;
  const aujourdhui = aujourdhuiParis();
  const initial = {
    couverts: Number(q.couverts) >= 1 ? Math.min(Number(q.couverts), reglages.maxCouverts) : undefined,
    jour: q.jour && /^\d{4}-\d{2}-\d{2}$/.test(q.jour) && q.jour >= aujourdhui ? q.jour : undefined,
    service: q.service === "midi" || q.service === "soir" ? (q.service as "midi" | "soir") : undefined,
  };

  return (
    <main className="bg-creme-fonce">
      <div className="mx-auto max-w-4xl px-4 pb-24 pt-32 sm:px-8 sm:pt-40">
        <p className="surtitre text-cuivre-fonce">Réservation</p>
        <h1 className="titre mt-3 text-5xl text-nuit sm:text-6xl">Votre table à La Tour</h1>
        <p className="mt-5 max-w-xl text-lg text-anthracite/80">
          Confirmation immédiate par e-mail. Pour plus de {reglages.maxCouverts} personnes ou une demande particulière, appelez-nous au{" "}
          <a href={`tel:${MAISON.telephoneLien}`} className="whitespace-nowrap text-cuivre-fonce underline underline-offset-2">
            {MAISON.telephone}
          </a>
          .
        </p>

        {reglages.ouvertEnLigne && RESERVATION_EN_LIGNE ? (
          <Reservateur maxCouverts={reglages.maxCouverts} aujourdhui={aujourdhui} horizonJours={reglages.horizonJours} initial={initial} />
        ) : (
          <div className="mt-12 bg-papier p-10 text-center">
            <p className="titre text-3xl text-nuit">Les réservations se prennent par téléphone.</p>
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
