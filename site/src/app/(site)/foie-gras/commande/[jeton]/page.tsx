import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseService } from "@/lib/supabase/serveur";
import { FOIES_GRAS, type Commande } from "@/lib/foie-gras";
import { MAISON } from "@/lib/maison";

export const metadata: Metadata = { title: "Votre commande de foie gras", robots: { index: false } };
export const dynamic = "force-dynamic";

const jourLong = (iso: string) =>
  new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));

export default async function PageCommande({ params, searchParams }: { params: Promise<{ jeton: string }>; searchParams: Promise<{ nouvelle?: string }> }) {
  const { jeton } = await params;
  const { nouvelle } = await searchParams;
  if (!/^[A-Za-z0-9_=-]{16,64}$/.test(jeton)) notFound();
  const { data } = await supabaseService().rpc("commande_par_jeton", { p_jeton: jeton });
  const c = data as Commande | null;
  if (!c?.id) notFound();

  const annulee = c.statut === "annulee";
  const lignes = [
    c.nb_tradition ? `${c.nb_tradition} × ${FOIES_GRAS.tradition.nom.toLowerCase()} (300 g)` : null,
    c.nb_truffe ? `${c.nb_truffe} × ${FOIES_GRAS.truffe.nom.toLowerCase()} (300 g)` : null,
  ].filter(Boolean);

  return (
    <main className="bg-nuit px-5 pb-20 pt-36 text-creme sm:pt-44">
      <div className="mx-auto max-w-xl text-center">
        <p className="surtitre text-or">{annulee ? "Commande annulée" : nouvelle ? "Merci !" : "Votre commande"}</p>
        <h1 className="titre mt-4 text-4xl sm:text-5xl">
          {annulee ? "Cette commande a été annulée" : nouvelle ? "Votre foie gras est réservé" : `Commande n° ${c.numero}`}
        </h1>
        {nouvelle && !annulee && c.email && <p className="mt-5 text-creme/80">Un e-mail de confirmation part à {c.email}.</p>}

        <div className="mt-10 border border-cuivre px-6 py-8">
          <p className="capitales text-[0.7rem] tracking-[0.3em] text-or">Commande n° {c.numero}</p>
          <ul className="mt-4 space-y-1 text-lg">
            {lignes.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
          <p className="titre mt-4 text-4xl">{c.total_euros} €</p>
          <p className="text-sm text-creme/70">à régler au retrait</p>
          <p className="mt-6 text-lg first-letter:uppercase">
            Retrait le <strong className="font-medium">{jourLong(c.retrait)}</strong>
          </p>
          <p className="mt-1 text-sm text-creme/70">
            Aux heures d’ouverture, au {MAISON.adresse}, {MAISON.ville}
          </p>
          {c.statut === "retiree" && <p className="mt-4 text-sm text-or">Commande retirée. Bonnes fêtes !</p>}
        </div>

        <p className="mt-8 text-creme/75">
          Un changement ou un empêchement ? Appelez-nous au{" "}
          <a href={`tel:${MAISON.telephoneLien}`} className="text-or underline underline-offset-2">
            {MAISON.telephone}
          </a>{" "}
          en rappelant le numéro de commande.
        </p>
        <Link href="/" className="btn btn-contour mt-10">
          Retour à l’accueil
        </Link>
      </div>
    </main>
  );
}
