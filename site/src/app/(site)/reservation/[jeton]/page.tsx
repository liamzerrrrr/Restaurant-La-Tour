import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseService } from "@/lib/supabase/serveur";
import { heureCourte, lireReglagesResa, type Reservation } from "@/lib/resa";
import { aujourdhuiParis } from "@/lib/dates";
import { MAISON } from "@/lib/maison";
import { Reservateur } from "../../reserver/Reservateur";
import { BoutonAnnuler } from "./BoutonAnnuler";

export const metadata: Metadata = { title: "Votre réservation", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const dateLongue = (jour: string) =>
  new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${jour}T12:00:00Z`));

export default async function PageReservation({
  params,
  searchParams,
}: {
  params: Promise<{ jeton: string }>;
  searchParams: Promise<{ nouvelle?: string; modifiee?: string; annulee?: string; modifier?: string }>;
}) {
  const { jeton } = await params;
  const q = await searchParams;
  if (!/^[A-Za-z0-9_=-]{16,64}$/.test(jeton)) notFound();

  const { data } = await supabaseService().rpc("reservation_par_jeton", { p_jeton: jeton });
  const r = data as Reservation | null;
  if (!r?.id) notFound();

  const reglages = await lireReglagesResa();
  const aujourdhui = aujourdhuiParis();
  const aVenir = r.statut === "confirmee" && r.jour >= aujourdhui;

  const titre = q.annulee
    ? "Réservation annulée"
    : r.statut === "annulee"
      ? "Cette réservation est annulée"
      : q.nouvelle
        ? "C’est noté, à bientôt !"
        : q.modifiee
          ? "Réservation modifiée"
          : "Votre réservation";

  return (
    <main className="bg-creme">
      <div className="mx-auto max-w-3xl px-5 pb-24 pt-36 sm:px-8 sm:pt-44">
        <p className="surtitre text-cuivre-fonce">Restaurant La Tour</p>
        <h1 className="titre mt-4 text-5xl text-nuit sm:text-6xl">{titre}</h1>
        {q.nouvelle && r.email && (
          <p className="mt-4 text-lg">
            {r.confirmation_le
              ? `Une confirmation vient de partir à ${r.email}.`
              : "Votre table est enregistrée. Gardez cette page : son adresse vous permet de modifier ou d’annuler."}
          </p>
        )}
        {q.annulee && <p className="mt-4 text-lg">Merci de nous avoir prévenus. Votre table est libérée pour d’autres convives.</p>}

        <section className={`mt-10 bg-white p-8 sm:p-10 ${r.statut === "annulee" ? "opacity-60" : ""}`}>
          <p className="titre text-3xl text-nuit first-letter:uppercase sm:text-4xl">{dateLongue(r.jour)}</p>
          <p className="titre mt-1 text-3xl text-cuivre-fonce">{heureCourte(r.heure)}</p>
          <dl className="mt-8 grid gap-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-anthracite/60">Personnes</dt>
              <dd className="mt-1 text-lg">{r.couverts}</dd>
            </div>
            <div>
              <dt className="text-anthracite/60">Au nom de</dt>
              <dd className="mt-1 text-lg">{r.nom}</dd>
            </div>
            <div>
              <dt className="text-anthracite/60">Adresse</dt>
              <dd className="mt-1">
                {MAISON.adresse}, {MAISON.ville}
              </dd>
            </div>
          </dl>
          {r.message && <p className="mt-6 border-l-2 border-cuivre-pale pl-4 text-sm italic">« {r.message} »</p>}

          {aVenir && !q.modifier && (
            <div className="mt-10 flex flex-wrap gap-3 border-t border-trait pt-8">
              <a href={`/reservation/${jeton}/agenda`} className="btn btn-contour">
                Ajouter à mon agenda
              </a>
              <Link href={`/reservation/${jeton}?modifier=1`} className="btn btn-contour">
                Modifier
              </Link>
              <BoutonAnnuler jeton={jeton} />
            </div>
          )}
        </section>

        {aVenir && q.modifier && (
          <section className="mt-10">
            <h2 className="titre text-4xl text-nuit">Changer de jour, d’heure ou de nombre</h2>
            <Reservateur
              maxCouverts={reglages.maxCouverts}
              aujourdhui={aujourdhui}
              horizonJours={reglages.horizonJours}
              modification={{ jeton, couverts: r.couverts, nom: r.nom }}
            />
            <p className="mt-6 text-center">
              <Link href={`/reservation/${jeton}`} className="text-sm text-cuivre-fonce underline underline-offset-2">
                Garder ma réservation telle quelle
              </Link>
            </p>
          </section>
        )}

        <p className="mt-10 text-center text-sm text-anthracite/70">
          Une question ? Appelez-nous au{" "}
          <a href={`tel:${MAISON.telephoneLien}`} className="text-cuivre-fonce underline underline-offset-2">
            {MAISON.telephone}
          </a>
          .
        </p>
        {r.statut === "annulee" && (
          <p className="mt-6 text-center">
            <Link href="/reserver" className="btn">
              Faire une nouvelle réservation
            </Link>
          </p>
        )}
      </div>
    </main>
  );
}
