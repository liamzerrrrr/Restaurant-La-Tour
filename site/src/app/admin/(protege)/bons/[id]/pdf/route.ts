import { NextResponse, type NextRequest } from "next/server";
import { membreConnecte } from "@/lib/admin";
import { supabaseConnecte } from "@/lib/supabase/serveur";
import { COLONNES_BON, nomFichierBon, pdfDuBon, type LigneBon } from "@/lib/emission";

/** Le PDF du bon, pour l'imprimer au comptoir ou le transmettre au client. */
export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await membreConnecte())) return new NextResponse("Non autorisé", { status: 401 });
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new NextResponse("Introuvable", { status: 404 });

  const db = await supabaseConnecte();
  const { data } = await db.from("cartes_cadeaux").select(COLONNES_BON).eq("id", id).maybeSingle();
  if (!data) return new NextResponse("Introuvable", { status: 404 });

  const bon = data as LigneBon;
  const pdf = await pdfDuBon(bon);
  return new NextResponse(Buffer.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${nomFichierBon(bon)}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
