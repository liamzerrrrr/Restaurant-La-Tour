import type { Metadata } from "next";
import Link from "next/link";
import { membreConnecte } from "@/lib/admin";
import { seDeconnecter } from "../connexion/actions";
import { BarreBasAdmin, NavAdmin } from "./NavAdmin";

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

  return (
    <div className="min-h-dvh bg-creme">
      <header className="sticky top-0 z-40 bg-nuit text-white print:hidden sm:static">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
          <Link href="/admin" className="flex items-baseline gap-3">
            <span className="font-serif text-2xl italic text-[#c9a037]">La Tour</span>
            <span className="surtitre hidden text-[0.6rem] text-white/70 sm:inline">Espace équipe</span>
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <Link href="/admin/valider" className="btn hidden !min-h-10 !px-5 sm:inline-flex">
              Valider un bon
            </Link>
            <span className="hidden text-white/80 md:inline">{membre.nom}</span>
            <form action={seDeconnecter}>
              <button className="text-white/70 underline-offset-2 hover:text-white hover:underline">Déconnexion</button>
            </form>
          </div>
        </div>
        <NavAdmin estGerant={membre.role === "gerant"} />
      </header>
      <main className="mx-auto max-w-6xl px-4 pb-32 pt-6 sm:px-5 sm:py-10">{children}</main>
      <BarreBasAdmin estGerant={membre.role === "gerant"} />
    </div>
  );
}
