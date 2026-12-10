import type { Metadata } from "next";
import Link from "next/link";
import { exigerGerant } from "@/lib/admin";
import { lireReglages } from "@/lib/reglages";
import { FormReglages } from "./FormReglages";

export const metadata: Metadata = { title: "Réglages" };

export default async function PageReglages() {
  await exigerGerant();
  const reglages = await lireReglages();
  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/admin/parametres" className="text-sm text-cuivre-fonce underline-offset-2 hover:underline">
        ← Réglages
      </Link>
      <h1 className="mt-4 text-3xl">Réglages de la vente en ligne</h1>
      <p className="mt-2 text-anthracite/80">Les changements s’appliquent tout de suite à la page de vente. Les cartes déjà vendues ne bougent pas.</p>
      <FormReglages reglages={reglages} />
    </div>
  );
}
