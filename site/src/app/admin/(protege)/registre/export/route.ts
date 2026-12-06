import { NextResponse, type NextRequest } from "next/server";
import { membreConnecte } from "@/lib/admin";
import { supabaseConnecte } from "@/lib/supabase/serveur";
import { aujourdhuiParis } from "@/lib/dates";
import { bornesMois, minuitParis, moisValide } from "@/lib/periode";
import { dateHeure, LIBELLE_CANAL, LIBELLE_STATUT, statutAffiche } from "@/lib/fiche";

/**
 * Export du mois pour le comptable : tous les bons vendus OU encaissés sur la
 * période. Format CSV « à la française » (point-virgule, virgule décimale,
 * BOM UTF-8) pour qu'Excel l'ouvre correctement d'un double-clic.
 */
export async function GET(requete: NextRequest) {
  if (!(await membreConnecte())) return new NextResponse("Non autorisé", { status: 401 });

  const mois = requete.nextUrl.searchParams.get("mois") ?? "";
  if (!moisValide(mois)) return new NextResponse("Mois invalide", { status: 400 });
  const { du, lendemain } = bornesMois(mois);
  const debut = minuitParis(du).toISOString();
  const fin = minuitParis(lendemain).toISOString();

  const db = await supabaseConnecte();
  const [{ data: bons, error }, { data: equipe }] = await Promise.all([
    db
      .from("cartes_cadeaux")
      .select("*")
      .or(`and(achete_le.gte.${debut},achete_le.lt.${fin}),and(utilise_le.gte.${debut},utilise_le.lt.${fin})`)
      .order("achete_le"),
    db.from("equipe").select("user_id, nom"),
  ]);
  if (error) return new NextResponse("Lecture impossible", { status: 500 });

  const noms = new Map((equipe ?? []).map((e) => [e.user_id, e.nom]));
  const aujourdhui = aujourdhuiParis();
  const cellule = (v: unknown) => {
    const t = v === null || v === undefined ? "" : String(v);
    // Guillemets si besoin, et neutralisation des formules (=, +, -, @) à l'ouverture dans un tableur.
    const sur = /^[=+\-@]/.test(t) ? `'${t}` : t;
    return /[;"\n\r]/.test(sur) ? `"${sur.replace(/"/g, '""')}"` : sur;
  };
  const euros = (c: number) => (c / 100).toFixed(2).replace(".", ",");
  const quand = (iso: string | null) => (iso ? dateHeure(iso).replace(" à ", " ") : "");
  const dansLeMois = (iso: string | null) => !!iso && Date.parse(iso) >= Date.parse(debut) && Date.parse(iso) < Date.parse(fin);

  const entetes = [
    "Code",
    "Bon papier",
    "Origine",
    "Montant (EUR)",
    "Acheté le",
    "Vendu ce mois",
    "Acheteur",
    "E-mail acheteur",
    "Bénéficiaire",
    "Statut",
    "Utilisé le",
    "Encaissé ce mois",
    "Encaissé par",
    "Valable jusqu'au",
    "Annulé le",
    "Motif d'annulation",
    "Paiement Stripe",
  ];
  const lignes = (bons ?? []).map((b) =>
    [
      b.code,
      b.reference_papier,
      LIBELLE_CANAL[b.canal as keyof typeof LIBELLE_CANAL],
      euros(b.montant_centimes),
      quand(b.achete_le),
      dansLeMois(b.achete_le) ? "oui" : "non",
      b.acheteur_nom,
      b.acheteur_email,
      b.beneficiaire_nom,
      LIBELLE_STATUT[statutAffiche(b.statut, b.expire_le, aujourdhui)],
      quand(b.utilise_le),
      dansLeMois(b.utilise_le) ? "oui" : "non",
      b.utilise_par ? (noms.get(b.utilise_par) ?? "") : "",
      b.expire_le.split("-").reverse().join("/"),
      quand(b.annule_le),
      b.motif_annulation,
      b.stripe_payment_intent,
    ]
      .map(cellule)
      .join(";"),
  );

  const csv = "﻿" + [entetes.join(";"), ...lignes].join("\r\n") + "\r\n";
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="cartes-cadeaux-la-tour-${mois}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
