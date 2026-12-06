import type { Metadata } from "next";
import Link from "next/link";
import { EnTete } from "@/components/EnTete";
import { PiedDePage } from "@/components/PiedDePage";
import { stripe } from "@/lib/stripe";
import { formaterEuros } from "@/lib/montant";
import { dateLongue } from "@/lib/dates";
import { MAISON } from "@/lib/maison";

export const metadata: Metadata = { title: "Merci", robots: { index: false } };
export const dynamic = "force-dynamic";

/**
 * Page de retour après paiement. Elle ne crée rien : le bon est émis par le
 * webhook Stripe. Elle relit seulement la session pour confirmer au client.
 */
export default async function PageMerci({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const { session_id } = await searchParams;

  let montant: number | null = null;
  let email: string | null = null;
  let pourBeneficiaire = false;
  let beneficiaire: string | null = null;
  let dateEnvoi: string | null = null;

  if (session_id?.startsWith("cs_")) {
    try {
      const session = await stripe().checkout.sessions.retrieve(session_id);
      if (session.payment_status === "paid") {
        montant = session.amount_total;
        email = session.customer_details?.email ?? null;
        pourBeneficiaire = session.metadata?.envoyer_a === "beneficiaire";
        beneficiaire = session.metadata?.beneficiaire_nom || null;
        dateEnvoi = session.metadata?.date_envoi || null;
      }
    } catch {
      // Session illisible : on affiche le message générique.
    }
  }

  return (
    <>
      <EnTete />
      <main className="mx-auto max-w-2xl px-5 py-16 sm:py-24">
        <p className="surtitre text-cuivre-fonce">Carte cadeau</p>
        <h1 className="mt-3 text-4xl">Merci, c’est offert.</h1>

        {montant !== null ? (
          <div className="mt-6 space-y-4 text-lg">
            <p>
              Votre paiement de <strong>{formaterEuros(montant)}</strong> est confirmé.
            </p>
            {pourBeneficiaire ? (
              <p>
                La carte partira chez {beneficiaire ?? "votre destinataire"} {dateEnvoi ? `le ${dateLongue(dateEnvoi)}` : "aujourd’hui"}, dans la
                matinée. Vous en recevez une copie {email ? `à ${email}` : "par e-mail"} d’ici quelques minutes.
              </p>
            ) : (
              <p>Votre carte arrive {email ? `à ${email}` : "par e-mail"} d’ici quelques minutes, en PDF, prête à imprimer ou à transférer.</p>
            )}
          </div>
        ) : (
          <p className="mt-6 text-lg">Votre carte arrive par e-mail d’ici quelques minutes.</p>
        )}

        <p className="mt-8 border-l-2 border-cuivre bg-creme px-4 py-3">
          Rien reçu dans un quart d’heure ? Regardez dans les indésirables, puis appelez-nous au{" "}
          <a href={`tel:${MAISON.telephoneLien}`} className="text-cuivre-fonce underline underline-offset-2">
            {MAISON.telephone}
          </a>{" "}
          : nous vous la renvoyons.
        </p>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/offrir" className="btn btn-contour">
            Offrir une autre carte
          </Link>
          <a href={MAISON.siteActuel} className="btn">
            Retour au restaurant
          </a>
        </div>
      </main>
      <PiedDePage />
    </>
  );
}
