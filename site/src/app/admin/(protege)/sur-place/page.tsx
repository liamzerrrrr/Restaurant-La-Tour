import type { Metadata } from "next";
import { exigerMembre } from "@/lib/admin";
import { lireReglages } from "@/lib/reglages";
import { FormulaireSurPlace } from "./FormulaireSurPlace";

export const metadata: Metadata = { title: "Vendre sur place" };

export default async function PageSurPlace() {
  await exigerMembre();
  const reglages = await lireReglages();
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-3xl">Vendre une carte sur place</h1>
      <p className="mt-2 text-anthracite/80">
        Encaissez d’abord le client en caisse, puis créez la carte ici : elle part par e-mail ou s’imprime aussitôt. Sert aussi à
        enregistrer un ancien bon papier pour le valider comme les autres.
      </p>
      <FormulaireSurPlace raccourcis={reglages.raccourcis} />
    </div>
  );
}
