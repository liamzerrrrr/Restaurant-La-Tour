import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseService } from "@/lib/supabase/serveur";
import { heureCourte, lireReglagesResa, type Reservation } from "@/lib/resa";
import { aujourdhuiParis } from "@/lib/dates";
import { MAISON } from "@/lib/maison";
import { Icone } from "@/components/Icone";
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
  const annulee = r.statut === "annulee";
  const aVenir = r.statut === "confirmee" && r.jour >= aujourdhui;

  if (aVenir && q.modifier) {
    return (
      <main className="bg-creme-fonce">
        <div className="mx-auto max-w-4xl px-4 pb-24 pt-32 sm:px-8 sm:pt-40">
          <Link href={`/reservation/${jeton}`} className="text-sm text-cuivre-fonce underline-offset-4 hover:underline">
            ← Garder ma réservation telle quelle
          </Link>
          <h1 className="titre mt-4 text-5xl text-nuit">Modifier ma réservation</h1>
          <p className="mt-3 text-anthracite/80">
            Actuellement : {dateLongue(r.jour)}, {heureCourte(r.heure)}, {r.couverts} personne{r.couverts > 1 ? "s" : ""}.
          </p>
          <Reservateur
            maxCouverts={reglages.maxCouverts}
            aujourdhui={aujourdhui}
            horizonJours={reglages.horizonJours}
            modification={{ jeton, couverts: r.couverts, nom: r.nom }}
            initial={{ jour: r.jour, service: r.service }}
          />
        </div>
      </main>
    );
  }

  const titre = annulee ? (q.annulee ? "Réservation annulée" : "Cette réservation est annulée") : q.modifiee ? "Réservation modifiée" : "Réservation confirmée";
  const sousTitre = q.annulee
    ? "Merci de nous avoir prévenus : votre table est proposée à d’autres convives."
    : q.nouvelle && r.email
      ? r.confirmation_le
        ? `Une confirmation vient de partir à ${r.email}. À très bientôt !`
        : "Votre table est enregistrée. Gardez cette page : son adresse permet de modifier ou d’annuler."
      : q.modifiee && r.email
        ? `Une nouvelle confirmation vient de partir à ${r.email}.`
        : null;

  return (
    <main className="bg-creme-fonce">
      <div className="mx-auto max-w-2xl px-4 pb-24 pt-32 sm:px-8 sm:pt-40">
        <div className="text-center">
          <span
            className={`mx-auto flex size-16 items-center justify-center rounded-full ${annulee ? "bg-anthracite/10 text-anthracite" : "bg-ok text-creme"}`}
            aria-hidden
          >
            <Icone nom={annulee ? "croix" : "coche"} className="size-8" />
          </span>
          <h1 className="titre mt-6 text-5xl text-nuit">{titre}</h1>
          {sousTitre && <p className="mx-auto mt-3 max-w-md text-lg text-anthracite/80">{sousTitre}</p>}
        </div>

        <section className={`mt-10 bg-papier shadow-[0_30px_60px_-30px_rgb(36_39_43/0.25)] ${annulee ? "opacity-70" : ""}`}>
          <div className="border-b border-trait px-6 py-6 sm:px-8">
            <p className="surtitre text-cuivre-fonce">Restaurant La Tour · Montady</p>
            <p className={`titre mt-3 text-3xl text-nuit first-letter:uppercase sm:text-4xl ${annulee ? "line-through" : ""}`}>{dateLongue(r.jour)}</p>
          </div>
          <ul className="divide-y divide-trait">
            <Ligne icone="horloge" texte={heureCourte(r.heure)} detail={r.service === "midi" ? "Déjeuner" : "Dîner"} />
            <Ligne icone="personnes" texte={`${r.couverts} personne${r.couverts > 1 ? "s" : ""}`} detail={`Au nom de ${r.nom}`} />
            <Ligne icone="lieu" texte={MAISON.adresse} detail={MAISON.ville} />
            {r.message && <Ligne icone="crayon" texte={`« ${r.message} »`} />}
          </ul>

          {aVenir && (
            <div className="grid grid-cols-2 gap-px border-t border-trait bg-trait sm:grid-cols-4">
              <Action href={`/reservation/${jeton}/agenda`} icone="ajout" libelle="Agenda" />
              <Action href={MAISON.itineraire} icone="lieu" libelle="Itinéraire" externe />
              <Action href={`tel:${MAISON.telephoneLien}`} icone="telephone" libelle="Appeler" />
              <Action href={`/reservation/${jeton}?modifier=1`} icone="crayon" libelle="Modifier" />
            </div>
          )}
        </section>

        {aVenir && (
          <>
            <section className="mt-8 bg-papier px-6 py-6 sm:px-8">
              <h2 className="titre text-2xl text-nuit">Bon à savoir</h2>
              <ul className="mt-4 space-y-3 text-[0.95rem] leading-relaxed">
                <li>La dernière commande est prise à 13 h 15 le midi et à 20 h 30 le soir.</li>
                <li>Tout est fait maison : le dessert se commande en même temps que le plat.</li>
                <li>Vous venez avec une carte cadeau ? Présentez-la en fin de repas, elle sera déduite de l’addition.</li>
                <li>Un retard, un convive en plus ? Appelez-nous au {MAISON.telephone}.</li>
              </ul>
            </section>
            <div className="mt-6 flex justify-center">
              <BoutonAnnuler jeton={jeton} />
            </div>
          </>
        )}

        {(annulee || !aVenir) && (
          <p className="mt-10 text-center">
            <Link href="/reserver" className="btn">
              Faire une nouvelle réservation
            </Link>
          </p>
        )}
      </div>
    </main>
  );
}

function Ligne({ icone, texte, detail }: { icone: Parameters<typeof Icone>[0]["nom"]; texte: string; detail?: string }) {
  return (
    <li className="flex items-start gap-4 px-6 py-4 sm:px-8">
      <span className="mt-0.5 text-cuivre">
        <Icone nom={icone} />
      </span>
      <span>
        <span className="block text-nuit">{texte}</span>
        {detail && <span className="block text-sm text-anthracite/60">{detail}</span>}
      </span>
    </li>
  );
}

function Action({ href, icone, libelle, externe }: { href: string; icone: Parameters<typeof Icone>[0]["nom"]; libelle: string; externe?: boolean }) {
  return (
    <a
      href={href}
      {...(externe ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="flex flex-col items-center gap-2 bg-papier px-3 py-5 text-sm text-nuit transition-colors hover:bg-creme-fonce"
    >
      <span className="text-cuivre">
        <Icone nom={icone} className="size-6" />
      </span>
      {libelle}
    </a>
  );
}
