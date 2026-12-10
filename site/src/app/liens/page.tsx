import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { MAISON, RESERVATION_EN_LIGNE } from "@/lib/maison";

export const metadata: Metadata = {
  title: "Liens · Restaurant La Tour, Montady",
  description: "Réserver une table, offrir un bon cadeau, voir la carte, appeler ou venir au Restaurant La Tour, à Montady.",
  alternates: { canonical: "/liens" },
};

const LIENS: { libelle: string; href: string; externe?: boolean; principal?: boolean }[] = [
  RESERVATION_EN_LIGNE
    ? { libelle: "Réserver une table", href: "/reserver?utm_source=instagram&utm_medium=bio", principal: true }
    : { libelle: "Réserver par téléphone", href: `tel:${MAISON.telephoneLien}`, principal: true },
  { libelle: "Commander le foie gras de Noël", href: "/foie-gras?utm_source=instagram&utm_medium=bio" },
  { libelle: "Offrir un bon cadeau", href: "/offrir?utm_source=instagram&utm_medium=bio" },
  { libelle: "La carte", href: "/la-carte?utm_source=instagram&utm_medium=bio" },
  { libelle: "Itinéraire", href: MAISON.itineraire, externe: true },
];

/** Page de liens pour la bio Instagram, à la façon d'un Linktree, sans menu ni pied de page. */
export default function PageLiens() {
  return (
    <main className="relative isolate flex min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-nuit px-5 py-14 text-creme">
      <Image
        src="/images/photos/fond-accueil-vue-drone-la-tour-montady.webp"
        alt=""
        fill
        priority
        sizes="100vw"
        className="-z-20 object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-nuit/70 via-nuit/85 to-nuit" aria-hidden />

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/logo/la-tour-logo-creme.svg" alt="Restaurant La Tour" width={354} height={82} className="h-16 w-auto" />
      <p className="capitales mt-5 text-[0.7rem] tracking-[0.3em] text-creme/70">Montady · Occitanie</p>
      <p className="titre mt-3 max-w-xs text-center text-2xl italic text-creme/90">Une cuisine de saison, face à l’étang de Montady.</p>

      <ul className="mt-10 flex w-full max-w-sm flex-col gap-3">
        {LIENS.map((l) => (
          <li key={l.libelle}>
            <a
              href={l.href}
              {...(l.externe ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className={`block w-full border py-4 text-center text-sm uppercase tracking-[0.18em] transition-colors ${
                l.principal
                  ? "border-cuivre bg-cuivre text-creme hover:bg-cuivre-fonce"
                  : "border-creme/40 bg-nuit/40 text-creme backdrop-blur-sm hover:border-creme hover:bg-creme hover:text-nuit"
              }`}
            >
              {l.libelle}
            </a>
          </li>
        ))}
      </ul>

      <p className="mt-10 text-center text-xs leading-relaxed text-creme/55">
        {MAISON.adresse}, {MAISON.ville}
        <br />
        <Link href="/" className="underline underline-offset-4 hover:text-creme">latourdemontady.com</Link>
      </p>
    </main>
  );
}
