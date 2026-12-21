import type { Metadata } from "next";
import Link from "next/link";
import { exigerGerant } from "@/lib/admin";

export const metadata: Metadata = { title: "Réglages" };

const TUILES = [
  { href: "/admin/reservations/plan", titre: "Plan de salle", texte: "Salles, tables, places et tables que l’on peut coller pour les grandes tablées." },
  { href: "/admin/reservations/reglages", titre: "Fermer un jour ou un service", texte: "Congés, privatisation, jour férié. Horaires et nombre de couverts." },
  { href: "/admin/equipe", titre: "Équipe", texte: "Donner ou retirer l’accès à l’espace équipe." },
  { href: "/admin/commandes/reglages", titre: "Foie gras de Noël", texte: "Ouvrir ou fermer les commandes, prix, stock, jours de retrait." },
  { href: "/admin/reglages", titre: "Vente en ligne des cartes cadeaux", texte: "Ouvrir ou fermer la vente, montants minimum et maximum, durée de validité." },
];

/** Réglages des gérants, regroupés sur une page pour ne pas encombrer la navigation. */
export default async function PageParametres() {
  await exigerGerant();
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl">Réglages</h1>
      <p className="mt-2 text-anthracite/75">Réservé aux gérants.</p>
      <ul className="mt-8 grid gap-3">
        {TUILES.map((t) => (
          <li key={t.href}>
            <Link href={t.href} className="flex items-center justify-between gap-4 bg-white px-5 py-5 transition-shadow hover:shadow-md">
              <span>
                <span className="block text-lg">{t.titre}</span>
                <span className="mt-1 block text-sm text-anthracite/70">{t.texte}</span>
              </span>
              <span aria-hidden className="text-2xl text-cuivre">
                ›
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
