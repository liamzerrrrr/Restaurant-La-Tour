import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { supabaseConnecte } from "@/lib/supabase/serveur";
import { FormulaireMotDePasse } from "./FormulaireMotDePasse";

export const metadata: Metadata = { title: "Choisir un mot de passe", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function PageMotDePasse() {
  const db = await supabaseConnecte();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) redirect("/admin/connexion");

  return (
    <main className="flex min-h-dvh items-center justify-center bg-nuit px-5 py-12">
      <div className="w-full max-w-sm bg-white p-6 sm:p-8">
        <p className="surtitre text-cuivre-fonce">Espace équipe</p>
        <h1 className="mt-2 text-2xl">Choisissez votre mot de passe</h1>
        <p className="mt-2 text-sm">Compte : {user.email}</p>
        <FormulaireMotDePasse />
      </div>
    </main>
  );
}
