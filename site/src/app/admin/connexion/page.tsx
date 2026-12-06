import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { membreConnecte, cheminSur } from "@/lib/admin";
import { FormulaireConnexion } from "./FormulaireConnexion";

export const metadata: Metadata = { title: "Connexion", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function PageConnexion({ searchParams }: { searchParams: Promise<{ suite?: string; erreur?: string }> }) {
  const { suite, erreur } = await searchParams;
  if (await membreConnecte()) redirect(cheminSur(suite));

  // Un client qui scanne le QR code de sa carte arrive ici : on le rassure.
  const depuisQr = suite?.startsWith("/admin/valider?code=");

  return (
    <main className="flex min-h-dvh items-center justify-center bg-nuit px-5 py-12">
      <div className="w-full max-w-sm">
        <p className="text-center font-serif text-4xl italic text-[#c9a037]">La Tour</p>
        <p className="surtitre mt-2 text-center text-[0.65rem] text-white/70">Espace équipe</p>

        <div className="mt-8 bg-white p-6 sm:p-8">
          {depuisQr && (
            <p className="mb-6 border-l-2 border-cuivre bg-creme px-3 py-2 text-sm">
              Vous êtes client ? Votre carte cadeau est prête : présentez-la simplement en fin de repas, l’équipe s’occupe du reste.
            </p>
          )}
          {erreur === "lien" && (
            <p role="alert" className="mb-6 text-sm text-alerte">
              Ce lien a expiré ou a déjà servi. Demandez-en un nouveau ci-dessous.
            </p>
          )}
          <FormulaireConnexion suite={suite ?? ""} />
        </div>
      </div>
    </main>
  );
}
