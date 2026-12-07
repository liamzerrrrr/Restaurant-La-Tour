import type { Metadata } from "next";
import Link from "next/link";
import { membreConnecte } from "@/lib/admin";
import { seDeconnecter } from "../connexion/actions";
import { NavAdmin } from "./NavAdmin";

export const metadata: Metadata = {
  title: { default: "Espace équipe", template: "%s — Espace équipe La Tour" },
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function LayoutAdmin({ children }: { children: React.ReactNode }) {
  const membre = await membreConnecte();

  if (!membre) {
    // Connecté, mais pas (ou plus) dans l'équipe active.
    return (
      <main className="flex min-h-dvh items-center justify-center bg-nuit px-5">
        <div className="max-w-sm bg-white p-8 text-center">
          <h1 className="text-xl">Accès non autorisé</h1>
          <p className="mt-3 text-sm">Ce compte n’a pas accès à l’espace équipe. Demandez à un gérant de vous ajouter.</p>
          <form action={seDeconnecter} className="mt-6">
            <button className="btn btn-contour w-full">Se déconnecter</button>
          </form>
        </div>
      </main>
    );
  }

  const liens = [
    { href: "/admin", libelle: "Accueil" },
    { href: "/admin/reservations", libelle: "Réservations" },
    { href: "/admin/registre", libelle: "Cartes cadeaux" },
    { href: "/admin/sur-place", libelle: "Vendre une carte" },
    ...(membre.role === "gerant"
      ? [
          { href: "/admin/reservations/reglages", libelle: "Fermer un jour · horaires" },
          { href: "/admin/equipe", libelle: "Équipe" },
          { href: "/admin/reglages", libelle: "Vente en ligne des cartes" },
        ]
      : []),
  ];

  return (
    <div className="min-h-dvh bg-creme">
      <header className="bg-nuit text-white print:hidden">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-3">
          <Link href="/admin" className="flex items-baseline gap-3">
            <span className="font-serif text-2xl italic text-[#c9a037]">La Tour</span>
            <span className="surtitre text-[0.6rem] text-white/70">Espace équipe</span>
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <Link href="/admin/valider" className="btn hidden !min-h-10 !px-5 sm:inline-flex">
              Valider un bon
            </Link>
            <span className="text-white/80">
              {membre.nom}
              {membre.role === "gerant" && <span className="text-white/50"> · gérant</span>}
            </span>
            <form action={seDeconnecter}>
              <button className="text-white/70 underline-offset-2 hover:text-white hover:underline">Déconnexion</button>
            </form>
          </div>
        </div>
        <NavAdmin liens={liens} />
      </header>
      <main className="mx-auto max-w-6xl px-5 pb-28 pt-8 sm:py-10">{children}</main>
      {/* Sur téléphone : le bouton « Valider un bon » reste toujours à portée de pouce. */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-trait bg-creme/95 p-3 backdrop-blur sm:hidden print:hidden">
        <Link href="/admin/valider" className="btn w-full !min-h-14 text-base">
          Valider un bon
        </Link>
      </div>
    </div>
  );
}
