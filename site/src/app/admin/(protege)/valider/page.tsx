import type { Metadata } from "next";
import { exigerMembre } from "@/lib/admin";
import { Validateur } from "./Validateur";

export const metadata: Metadata = { title: "Valider un bon" };

export default async function PageValider({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  const membre = await exigerMembre();
  const { code } = await searchParams;
  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-3xl">Valider une carte cadeau</h1>
      <p className="mt-2 text-anthracite/80">Saisissez le code de la carte ou scannez son QR code avec l’appareil photo.</p>
      <Validateur codeInitial={code ?? ""} estGerant={membre.role === "gerant"} />
    </div>
  );
}
