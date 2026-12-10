import { NextResponse, type NextRequest } from "next/server";
import { supabaseService } from "@/lib/supabase/serveur";
import { minuitParis } from "@/lib/periode";
import { MAISON } from "@/lib/maison";
import type { Reservation } from "@/lib/resa";

/** Fichier .ics pour ajouter la réservation à son agenda (iPhone, Google, Outlook). */
export async function GET(_: NextRequest, { params }: { params: Promise<{ jeton: string }> }) {
  const { jeton } = await params;
  if (!/^[A-Za-z0-9_=-]{16,64}$/.test(jeton)) return new NextResponse("Introuvable", { status: 404 });
  const { data } = await supabaseService().rpc("reservation_par_jeton", { p_jeton: jeton });
  const r = data as Reservation | null;
  if (!r?.id) return new NextResponse("Introuvable", { status: 404 });

  const [h, m] = r.heure.split(":").map(Number);
  const debut = new Date(minuitParis(r.jour).getTime() + (h * 60 + m) * 60_000);
  const fin = new Date(debut.getTime() + 2 * 3600_000);
  const ics = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

  const contenu = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Restaurant La Tour//Reservation//FR",
    "BEGIN:VEVENT",
    `UID:${r.id}@latourdemontady.com`,
    `DTSTAMP:${ics(new Date())}`,
    `DTSTART:${ics(debut)}`,
    `DTEND:${ics(fin)}`,
    `SUMMARY:Restaurant La Tour (${r.couverts} pers.)`,
    `LOCATION:${MAISON.adresse.replace(/,/g, "\\,")}\\, ${MAISON.ville}`,
    `DESCRIPTION:Réservation au nom de ${r.nom}. Tél. ${MAISON.telephone}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  return new NextResponse(contenu, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="reservation-la-tour.ics"',
      "Cache-Control": "private, no-store",
    },
  });
}
